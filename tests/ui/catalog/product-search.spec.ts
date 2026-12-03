import { test, expect } from "../../../src/fixtures/testFixtures.js";
import {
  assertNoInterstitialBlock,
  gotoAndVerify,
} from "../../../src/utils/navigation.js";

function parsePrice(price: string): number {
  const value = Number(price.replace(/[^\d.]/g, "").trim());
  if (!Number.isFinite(value)) {
    throw new Error(`Unparseable product price: ${JSON.stringify(price)}`);
  }
  return value;
}

test.describe("Product Catalog Search @UI @catalog", () => {
  test("@AE-07 @P0 @ProductCatalog @UI searches catalog for matching products", async ({
    page,
    homePage,
    productsPage,
  }) => {
    await gotoAndVerify(page, "/");
    await assertNoInterstitialBlock(page);
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);

    const searchTerm = "Dress";
    await productsPage.searchFor(searchTerm);

    await expect(
      page.getByRole("heading", { name: /searched products/i }),
    ).toBeVisible();
    await expect(page.locator(".productinfo p").first()).toBeVisible();
  });

  test("@AE-06 @P0 @ProductCatalog @UI renders products matching productsList API structure", async ({
    page,
    productsApi,
    productsPage,
  }) => {
    const apiResult = await productsApi.listProducts();
    expect(apiResult.responseCode).toBe(200);
    expect(apiResult.products.length).toBeGreaterThan(0);

    await gotoAndVerify(page, "/products");
    await assertNoInterstitialBlock(page);
    await expect(productsPage.allProductsHeading).toBeVisible();

    const apiProductsById = new Map(
      apiResult.products.map((product) => [product.id, product]),
    );
    const productCards = page.locator(".features_items .product-image-wrapper");
    const cardCount = await productCards.count();
    expect(cardCount).toBeGreaterThan(0);

    for (let index = 0; index < cardCount; index += 1) {
      const card = productCards.nth(index);
      const productIdAttribute = await card
        .locator(".add-to-cart[data-product-id]")
        .first()
        .getAttribute("data-product-id");
      expect(productIdAttribute).not.toBeNull();

      const productId = Number(productIdAttribute);
      expect(Number.isInteger(productId)).toBe(true);
      const apiProduct = apiProductsById.get(productId);
      if (!apiProduct) {
        throw new Error(
          `Rendered catalog product ${productId} was not returned by productsList`,
        );
      }

      const uiName = await card.locator(".productinfo p").evaluate((element) =>
        Array.from(element.childNodes)
          .filter((child) => child.nodeType === Node.TEXT_NODE)
          .map((child) => child.textContent ?? "")
          .join("")
          .trim(),
      );
      expect(uiName).toBe(apiProduct.name.trim());

      const uiPrice = (
        await card.locator(".productinfo h2").innerText()
      ).trim();
      const apiPrice = apiProduct.price.trim();
      expect(parsePrice(uiPrice)).toBe(parsePrice(apiPrice));
    }
  });

  test("@AE-08 @P1 @SearchInvalid @UI displays zero product cards for unmatched search query", async ({
    page,
    homePage,
    productsPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();

    await productsPage.searchFor(`ZZZ_NON_EXISTENT_SKU_${Date.now()}`);

    await expect(
      page.getByRole("heading", { name: /Searched Products/i }),
    ).toBeVisible();
    await expect(
      page.locator(".features_items .product-image-wrapper"),
    ).toHaveCount(0);
  });

  test("@AE-06 @P0 @Productcatalogue @UI verifies all products and a product detail page", async ({
    page,
    homePage,
    productsPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);
    await productsPage.verifyAllProductsAndProductDetailPage();
  });

  //Displays products for selected categories
  test("@AE-09 @P1 @CategoryFiltering @UI displays products for selected categories", async ({
    page,
    homePage,
    productsPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);
    await productsPage.verifyProductsForSelectedCategories();
  });

  //Displays products for selected brands
  test("@AE-10 @P1 @BrandFiltering @UI displays products for selected brands", async ({
    page,
    homePage,
    productsPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);
    await productsPage.verifyProductsForSelectedBrands();
  });

  //Add multiple products to cart and verify both products are in the cart
  test("@AE-11 @P0 @CartMultipleItems @UI add multiple products to cart and verify both products are in the cart", async ({
    page,
    homePage,
    productsPage,
    cartPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);
    await productsPage.addMultipleProductsToCartAndVerify([1, 2]);
    await assertNoInterstitialBlock(page);
    await homePage.openCart();
    expect(await cartPage.rowCount()).toBe(2);
  });
});

test("@AE-14 @P0 @CartPersistOnLogin @UI Search product, Add to Cart, verify products in cart, login and verify products should remain in cart", async ({
  page,
  homePage,
  productsPage,
  loginPage,
  provisionedAccount,
}) => {
  await test.step("Navigate to products page", async () => {
    await gotoAndVerify(page, "/");
    await homePage.openProducts();
    await assertNoInterstitialBlock(page);
  });
  await test.step("Search for a product and add to cart", async () => {
    await productsPage.searchProductAndAddToCart("Top", 1);
  });
  await test.step("Verify product is in cart", async () => {
    await homePage.openCart();
    await assertNoInterstitialBlock(page);
    expect(
      await page.locator(".cart_info .cart_product").count(),
    ).toBeGreaterThan(0);
  });
  await test.step("Login and verify product remains in cart", async () => {
    await homePage.openSignupLogin();
    await assertNoInterstitialBlock(page);
    await loginPage.login(
      provisionedAccount.email,
      provisionedAccount.password,
    );
    await expect(
      page.getByText(
        new RegExp(`Logged in as ${provisionedAccount.name}`, "i"),
      ),
    ).toBeVisible();
    await test.step("Verify product is still in cart after login", async () => {
      await homePage.openCart();
      await assertNoInterstitialBlock(page);
      expect(
        await page.locator(".cart_info .cart_product").count(),
      ).toBeGreaterThan(0);
    });
  });
});
