import { test, expect } from "../../../src/fixtures/testFixtures.js";
import {
  assertNoInterstitialBlock,
  gotoAndVerify,
} from "../../../src/utils/navigation.js";

test.describe("Authentication Flow @UI @auth", () => {
  test("@AE-02 @P0 @ValidLogin @UI signs in with provisioned account credentials", async ({
    page,
    homePage,
    loginPage,
    provisionedAccount,
  }) => {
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
  test("@AE-03 @P0 @InvalidLogin @UI @auth @negative shows error message for invalid login credentials", async ({
    page,
    homePage,
    loginPage,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openSignupLogin();

    await loginPage.login(
      `invalid_${Date.now()}@example.com`,
      "IncorrectPass!99",
    );

    await expect(
      page.getByText(/Your email or password is incorrect!/i),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login/i);
  });

  test("@AE-04 @P1 @DuplicateRegistration @UI @auth @negative prevents signup when email already exists", async ({
    page,
    homePage,
    loginPage,
    provisionedAccount,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openSignupLogin();

    await loginPage.startSignup(
      provisionedAccount.name,
      provisionedAccount.email,
    );

    await expect(page.getByText(/Email Address already exist!/i)).toBeVisible();
  });

  test("@AE-01 @P0 @Account registration @UI signs up a new user from the Signup / Login page", async ({
    page,
    homePage,
    loginPage,
    accountsApi,
  }) => {
    const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const name = `UI Signup ${uniqueSuffix}`;
    const email = `ui.signup.${uniqueSuffix}@example.com`;
    const password = `Pass!${uniqueSuffix}`;
    let accountCreated = false;

    try {
      await gotoAndVerify(page, "/");
      await homePage.openSignupLogin();
      await loginPage.startSignup(name, email);

      await expect(page.getByText(/enter account information/i)).toBeVisible();
      await loginPage.completeSignup({
        password,
        firstName: "UI",
        lastName: "Signup",
        company: "QA Capstone",
        address: "123 Test Automation Lane",
        country: "Canada",
        state: "Ontario",
        city: "Toronto",
        zipcode: "M5V2T6",
        mobileNumber: "4165550199",
      });

      await expect(page.getByText(/account created!/i)).toBeVisible();
      accountCreated = true;
      await page.getByRole("link", { name: /continue/i }).click();
      await expect(
        page.getByText(new RegExp(`Logged in as ${name}`, "i")),
      ).toBeVisible();
    } finally {
      if (accountCreated) {
        const deleteResult = await accountsApi.deleteAccount(email, password);
        expect(deleteResult.responseCode).toBe(200);
      }
    }
  });

  test("@AE-02 @P0 @login/logout @UI @auth signs out the provisioned account", async ({
    page,
    homePage,
    loginPage,
    provisionedAccount,
  }) => {
    await gotoAndVerify(page, "/");
    await homePage.openSignupLogin();
    await loginPage.login(
      provisionedAccount.email,
      provisionedAccount.password,
    );

    await expect(
      page.getByText(
        new RegExp(`Logged in as ${provisionedAccount.name}`, "i"),
      ),
    ).toBeVisible();

    await page.getByRole("link", { name: /logout/i }).click();
    await expect(page).toHaveURL(/\/login/i);
  });
});
