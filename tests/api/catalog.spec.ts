import { test, expect } from "../../src/fixtures/testFixtures.js";

test.describe("Catalog API Contracts @API", () => {
  test("@AE-06 @P0 @API1 lists products and validates schema fields", async ({
    productsApi,
  }) => {
    const result = await productsApi.listProducts();

    expect(result.responseCode).toBe(200);
    expect(result.products.length).toBeGreaterThan(0);

    const firstProduct = result.products[0];
    expect(Number.isFinite(firstProduct.id)).toBe(true);
    expect(firstProduct.id).toBeGreaterThan(0);
    expect(firstProduct.name.trim().length).toBeGreaterThan(0);
    expect(firstProduct.price.trim().length).toBeGreaterThan(0);
  });

  test("@AE-07 @P0 @SearchRelevance @API5 searches products by keyword and returns matching items", async ({
    productsApi,
  }) => {
    const query = "Top";
    const result = await productsApi.searchProducts(query);

    expect(result.responseCode).toBe(200);
    expect(Array.isArray(result.products)).toBe(true);
    expect(result.products.length).toBeGreaterThan(0);

    const hasMatchingNameOrCategory = result.products.some(
      (item) =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        (item.category?.category ?? "")
          .toLowerCase()
          .includes(query.toLowerCase()),
    );
    expect(hasMatchingNameOrCategory).toBe(true);
  });

  //@AE-08 @api searches products without passing search_product parameter and expects 400 response code
  test("@AE-08 @P1 @SearchEmpty @API6 searches products without passing search_product parameter and expects 400 response code", async ({
    request,
  }) => {
    const response = await request.post("/api/searchProduct");
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.responseCode).toBe(400);
  });
  //@AE-10 @api All brands
  test("@AE-10 @P1 @API3 get all brands", async ({ productsApi }) => {
    const result = await productsApi.listBrands();
    expect(result.responseCode).toBe(200);
    expect(result.brands.length).toBeGreaterThan(0);
    expect(result.brands[0]).toEqual(
      expect.objectContaining({
        id: expect.any(Number),
        brand: expect.any(String),
      }),
    );
  });
  
});

test.describe("@AE-23 @P1 @APIMethodvalidation @API productsList unsupported methods @API", () => {
  test("@AE-23 @API2 Returns responseCode 405 when POST is used on productsList", async ({
    productsApi,
  }) => {
    const result = await productsApi.postProductsList();

    expect(result.responseCode).toBe(405);
    expect(result.message).toMatch(/method is not supported/i);
  });

  test("@AE-23 @API4 Returns responseCode 405 when PUT is used on productsList", async ({
    productsApi,
  }) => {
    const result = await productsApi.putProductsList();

    expect(result.responseCode).toBe(405);
    expect(result.message).toMatch(/method is not supported/i);
  });
});
