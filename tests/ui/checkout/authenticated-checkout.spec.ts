import { readFile } from "node:fs/promises";
import { test, expect } from "../../../src/fixtures/testFixtures.js";
import {
  assertNoInterstitialBlock,
  gotoAndVerify,
} from "../../../src/utils/navigation.js";

test.describe("E2E flow of customer purchase journey @UI @catalog @checkout", () => {
  test("@AE-16 @AE-17 @P0 @P1 @AddressConsistency @UI logs in with provisioned account, adds product to cart, and reaches checkout", async ({
    page,
    homePage,
    loginPage,
    productsPage,
    cartPage,
    checkoutPage,
    provisionedAccount,
    paymentPage,
    paymentDonePage,
  }, testInfo) => {
    await test.step("Log in with provisioned account", async () => {
      await gotoAndVerify(page, "/");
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
    });

    await test.step("Search product, add to cart, and verify cart contents", async () => {
      await homePage.openProducts();
      await assertNoInterstitialBlock(page);
      await productsPage.searchFor("Top");

      await productsPage.addToCartButtonForProductId(1).click();
      await productsPage.clickContinueShoppingIfVisible();

      await homePage.openCart();
      await assertNoInterstitialBlock(page);
      expect(await cartPage.rowCount()).toBeGreaterThan(0);
    });

    await test.step("Proceed to checkout, verify address details, and place order", async () => {
      await cartPage.proceedToCheckout();
      await assertNoInterstitialBlock(page);

      await expect(checkoutPage.deliveryAddressBox).toContainText(
        provisionedAccount.firstname,
      );
      await expect(checkoutPage.deliveryAddressBox).toContainText(
        provisionedAccount.city,
      );
      await expect(checkoutPage.billingAddressBox).toContainText(
        provisionedAccount.address1,
      );
      await expect(checkoutPage.placeOrderButton).toBeVisible();

      await checkoutPage.enterCommentAndPlaceOrder(
        "Please deliver between 9 AM and 5 PM.",
      );
      await expect(page).toHaveURL(/\/payment\/?$/);
      await assertNoInterstitialBlock(page);
      await expect(paymentPage.heading).toBeVisible();
      await expect(paymentPage.nameOnCardInput).toBeVisible();
    });

    await test.step("Enter payment details and confirm order", async () => {
      await paymentPage.enterCardDetails(
        "John Doe",
        "4111111111111111",
        "123",
        "12",
        "2025",
      );
      await paymentPage.payAndConfirmOrder();
      await assertNoInterstitialBlock(page);
    });

    await test.step("Verify order confirmation and download invoice", async () => {
      await paymentDonePage.verifyOrderPlaced();

      const invoiceDownload = await paymentDonePage.downloadInvoice();
      const filename = invoiceDownload.suggestedFilename();
      expect(filename).toMatch(/invoice/i);
      expect(await invoiceDownload.failure()).toBeNull();

      const invoicePath = testInfo.outputPath(filename);
      await invoiceDownload.saveAs(invoicePath);
      const invoiceContents = await readFile(invoicePath);
      expect(invoiceContents.length).toBeGreaterThan(0);
    });
  });

  test("@AE-15 @P0 @EndToEndOrder @UI creates a new account, completes a purchase, and deletes the account", async ({
    page,
    homePage,
    loginPage,
    productsPage,
    cartPage,
    checkoutPage,
    paymentPage,
    paymentDonePage,
    accountsApi,
  }, testInfo) => {
    const uniqueSuffix = `${Date.now()}_${testInfo.workerIndex}_${Math.floor(Math.random() * 10000)}`;
    const name = `Checkout User ${uniqueSuffix}`;
    const email = `checkout.user.${uniqueSuffix}@example.com`;
    const password = `Pass!${uniqueSuffix}`;
    const firstName = "Checkout";
    const lastName = "Tester";
    const address = "123 Test Automation Lane";
    const city = "Toronto";
    let accountCreated = false;

    try {
      await test.step("Create and sign in to a new account", async () => {
        await gotoAndVerify(page, "/");
        await homePage.openSignupLogin();
        await assertNoInterstitialBlock(page);
        await loginPage.startSignup(name, email);

        await expect(
          page.getByText(/enter account information/i),
        ).toBeVisible();
        await loginPage.completeSignup({
          password,
          firstName,
          lastName,
          company: "QA Capstone",
          address,
          country: "Canada",
          state: "Ontario",
          city,
          zipcode: "M5V2T6",
          mobileNumber: "4165550199",
        });

        await expect(page.getByText(/account created!/i)).toBeVisible();
        accountCreated = true;
        await page.getByRole("link", { name: /continue/i }).click();
        await expect(
          page.getByText(new RegExp(`Logged in as ${name}`, "i")),
        ).toBeVisible();
      });

      await test.step("Add a product to the cart and verify checkout address", async () => {
        await homePage.openProducts();
        await assertNoInterstitialBlock(page);
        await productsPage.searchFor("Top");
        await productsPage.addToCartButtonForProductId(1).click();
        await productsPage.clickContinueShoppingIfVisible();

        await homePage.openCart();
        await assertNoInterstitialBlock(page);
        await expect(cartPage.cartRows.first()).toBeVisible();
        await cartPage.proceedToCheckout();
        await assertNoInterstitialBlock(page);

        await expect(checkoutPage.deliveryAddressBox).toContainText(firstName);
        await expect(checkoutPage.deliveryAddressBox).toContainText(city);
        await expect(checkoutPage.billingAddressBox).toContainText(address);
        await expect(checkoutPage.placeOrderButton).toBeVisible();
        await checkoutPage.enterCommentAndPlaceOrder(
          "Please deliver between 9 AM and 5 PM.",
        );
        await expect(page).toHaveURL(/\/payment\/?$/);
        await assertNoInterstitialBlock(page);
        await expect(paymentPage.heading).toBeVisible();
      });

      await test.step("Complete payment and verify order confirmation", async () => {
        await paymentPage.enterCardDetails(
          "John Doe",
          "4111111111111111",
          "123",
          "12",
          "2025",
        );
        await paymentPage.payAndConfirmOrder();
        await assertNoInterstitialBlock(page);
        await paymentDonePage.verifyOrderPlaced();

        const invoiceDownload = await paymentDonePage.downloadInvoice();
        const filename = invoiceDownload.suggestedFilename();
        expect(filename).toMatch(/invoice/i);
        expect(await invoiceDownload.failure()).toBeNull();

        const invoicePath = testInfo.outputPath(filename);
        await invoiceDownload.saveAs(invoicePath);
        const invoiceContents = await readFile(invoicePath);
        expect(invoiceContents.length).toBeGreaterThan(0);
      });
    } finally {
      if (accountCreated) {
        const deleteResult = await accountsApi.deleteAccount(email, password);
        expect(deleteResult.responseCode).toBe(200);
        expect(deleteResult.message).toMatch(/account deleted!/i);

        const loginAfterDelete = await accountsApi.verifyLogin(email, password);
        expect(loginAfterDelete.responseCode).toBe(404);
      }
    }
  });
});
