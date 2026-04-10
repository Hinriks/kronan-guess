import type {
  KronanCategory,
  KronanProduct,
  KronanProductDetail,
  KronanSearchResult,
} from "@/types";

const BASE_URL = process.env.KRONAN_API_BASE_URL || "https://api.kronan.is/api/v1";
const TOKEN = process.env.KRONAN_API_TOKEN || "";

function headers(): HeadersInit {
  return {
    Authorization: `AccessToken ${TOKEN}`,
    "Content-Type": "application/json",
  };
}

/** Fetch the full category tree from Krónan */
export async function fetchCategories(): Promise<KronanCategory[]> {
  const res = await fetch(`${BASE_URL}/categories/`, { headers: headers() });
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}

interface CategoryProductsResponse {
  name: string;
  count: number;
  page: number;
  pageCount: number;
  hasNextPage: boolean;
  products: KronanProduct[];
}

/** Fetch products for a category slug */
export async function fetchCategoryProducts(
  slug: string,
  page = 1
): Promise<{ products: KronanProduct[]; hasNextPage: boolean }> {
  const res = await fetch(
    `${BASE_URL}/categories/${slug}/products/?page=${page}`,
    { headers: headers() }
  );
  if (!res.ok) throw new Error(`Failed to fetch products for ${slug}: ${res.status}`);
  const data: CategoryProductsResponse = await res.json();
  return {
    products: Array.isArray(data.products) ? data.products : [],
    hasNextPage: data.hasNextPage ?? false,
  };
}

/** Fetch full product detail by SKU.
 *  Note: tags come back as { slug, name } objects — we extract the name strings. */
export async function fetchProductDetail(sku: string): Promise<KronanProductDetail> {
  const res = await fetch(`${BASE_URL}/products/${sku}/`, { headers: headers() });
  if (!res.ok) throw new Error(`Failed to fetch product ${sku}: ${res.status}`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: any = await res.json();
  return {
    sku: data.sku,
    name: data.name,
    price: data.price,
    image: data.image ?? null,
    thumbnail: data.thumbnail ?? null,
    description: data.description ?? null,
    countryOfOrigin: data.countryOfOrigin ?? null,
    tags: Array.isArray(data.tags) ? data.tags.map((t: { name: string }) => t.name) : [],
    pricePerKilo: data.pricePerKilo ?? null,
    category: null, // product detail endpoint doesn't include category
  };
}

/** Search products by query string */
export async function searchProducts(query: string): Promise<KronanSearchResult[]> {
  const res = await fetch(`${BASE_URL}/products/search/`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`Failed to search products: ${res.status}`);
  const data = await res.json();
  const results = Array.isArray(data) ? data : data.hits || data.products || data.results || [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return results.map((p: any) => ({
    sku: p.sku,
    name: p.name,
    thumbnail: p.thumbnail || p.image,
  }));
}

/** Recursively collect all leaf category slugs from the category tree */
function collectLeafSlugs(categories: KronanCategory[]): string[] {
  const slugs: string[] = [];
  for (const cat of categories) {
    if (cat.children && cat.children.length > 0) {
      slugs.push(...collectLeafSlugs(cat.children));
    } else {
      slugs.push(cat.slug);
    }
  }
  return slugs;
}

/** Check if a product has the fields needed for a good game round */
function isEligible(detail: KronanProductDetail): boolean {
  return (
    !!detail.countryOfOrigin &&
    detail.countryOfOrigin.trim().length > 0 &&
    detail.tags.length > 0 &&
    !!detail.image
  );
}

/** Pick a random product from the Krónan catalog using a deterministic seed.
 *  Skips products missing countryOfOrigin, tags, or image.
 *  Tries multiple categories/products before giving up. */
export async function fetchRandomProduct(seed: number): Promise<KronanProductDetail> {
  const categories = await fetchCategories();
  const leafSlugs = collectLeafSlugs(categories);

  const MAX_CATEGORY_ATTEMPTS = 10;
  const MAX_PRODUCT_ATTEMPTS = 5;

  for (let catAttempt = 0; catAttempt < MAX_CATEGORY_ATTEMPTS; catAttempt++) {
    const catIndex = (seed + catAttempt) % leafSlugs.length;
    const slug = leafSlugs[catIndex];

    let page: Awaited<ReturnType<typeof fetchCategoryProducts>>;
    try {
      page = await fetchCategoryProducts(slug, 1);
    } catch {
      continue;
    }

    if (page.products.length === 0) continue;

    for (let prodAttempt = 0; prodAttempt < Math.min(MAX_PRODUCT_ATTEMPTS, page.products.length); prodAttempt++) {
      const prodIndex = (seed + prodAttempt) % page.products.length;
      const product = page.products[prodIndex];

      try {
        const detail = await fetchProductDetail(product.sku);
        if (isEligible(detail)) {
          return detail;
        }
        console.log(`[daily] Skipping ${product.sku} (${detail.name}) — missing fields`);
      } catch {
        // Product detail fetch failed, try next
      }
    }
  }

  throw new Error("Could not find an eligible product after multiple attempts");
}
