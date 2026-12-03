import { test, expect } from "../../src/fixtures/testFixtures.js";

test.describe("Accounts & Auth API Contracts @API", () => {
  test("@AE-05 @P1 @LoginAPIValidation @API verifies provisioned account credentials via verifyLogin", async ({
    accountsApi,
    provisionedAccount,
  }) => {
    const loginResult = await accountsApi.verifyLogin(
      provisionedAccount.email,
      provisionedAccount.password,
    );

    expect(loginResult.responseCode).toBe(200);
    expect(loginResult.message.toLowerCase()).toContain("user exists");
  });

  test("@AE-03 @P0 @InvalidLogin @API returns 404 in payload for non-existent login credentials", async ({
    accountsApi,
  }) => {
    const result = await accountsApi.verifyLogin(
      `nonexistent_${Date.now()}@example.com`,
      "WrongPassword123!",
    );

    expect(result.responseCode).toBe(404);
    expect(result.message).toMatch(/User not found!/i);
  });

  test("@AE-01 @P0 @Account registration @API Creates a new user, verifies login, and deletes this user", async ({
    accountsApi,
    provisionedAccount,
  }) => {
    const newAccount = {
      ...provisionedAccount,
      name: "New API User",
      email: `new_api_user_${Date.now()}@example.com`,
    };

    const createResult = await accountsApi.createAccount(newAccount);
    expect(createResult.responseCode).toBe(201);
    expect(createResult.message).toMatch(/user created!/i);

    const loginResult = await accountsApi.verifyLogin(
      newAccount.email,
      newAccount.password,
    );
    expect(loginResult.responseCode).toBe(200);
    expect(loginResult.message.toLowerCase()).toContain("user exists");

    const deleteResult = await accountsApi.deleteAccount(
      newAccount.email,
      newAccount.password,
    );
    expect(deleteResult.responseCode).toBe(200);
    expect(deleteResult.message).toMatch(/account deleted!/i);

    const loginAfterDelete = await accountsApi.verifyLogin(
      newAccount.email,
      newAccount.password,
    );
    expect(loginAfterDelete.responseCode).toBe(404);
    expect(loginAfterDelete.message).toMatch(/user not found!/i);
  });

  test("@AE-05 @P1 @LoginAPIValidation @API returns 400 in payload when email parameter is omitted from verifyLogin", async ({
    request,
  }) => {
    const response = await request.post("/api/verifyLogin", {
      form: { password: "SomePassword123!" },
    });

    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.responseCode).toBe(400);
    expect(body.message).toMatch(/email or password parameter is missing/i);
  });

  test("@AE-05 @P1 @LoginAPIValidation @API returns 400 in payload when registering with an already existing email", async ({
    accountsApi,
    provisionedAccount,
  }) => {
    const duplicateResponse = await accountsApi.createAccount({
      ...provisionedAccount,
      name: "Duplicate User",
    });

    expect(duplicateResponse.responseCode).toBe(400);
    expect(duplicateResponse.message).toMatch(/Email already exists!/i);
  });
});

test.describe("@AE-22 Account API Crud", () => {
  test("@AE-22 @API11 creates, retrieves, updates, and deletes the same account", async ({
    accountsApi,
    request,
  }) => {
    const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const account = {
      name: `CRUD API User ${uniqueSuffix}`,
      email: `crud.api.${uniqueSuffix}@example.com`,
      password: `Pass!${uniqueSuffix}`,
      firstname: "CRUD",
      lastname: "Tester",
      company: "QA Capstone",
      address1: "123 Test Automation Lane",
      country: "Canada",
      zipcode: "M5V2T6",
      state: "Ontario",
      city: "Toronto",
      mobile_number: "4165550199",
    };
    const updatedName = `Updated CRUD User ${uniqueSuffix}`;
    const updatedCity = "Ottawa";
    let accountCreated = false;
    let accountDeleted = false;
    let testError: unknown;
    let hasTestError = false;

    try {
      await test.step("Create a new account", async () => {
        const createResult = await accountsApi.createAccount(account);
        accountCreated = createResult.responseCode === 201;
        expect(createResult.responseCode).toBe(201);
        expect(createResult.message).toMatch(/user created!/i);
      });

      await test.step("@AE-22 @API14 Get the new account and verify its details", async () => {
        const response = await request.get("/api/getUserDetailByEmail", {
          params: { email: account.email },
        });
        expect(response.ok()).toBeTruthy();
        const result = await response.json();
        expect(result.responseCode).toBe(200);
        expect(result.user).toEqual(
          expect.objectContaining({
            name: account.name,
            email: account.email,
            city: account.city,
          }),
        );
      });

      await test.step("@AE-22 @API13 Update the account", async () => {
        const response = await request.put("/api/updateAccount", {
          form: {
            ...account,
            name: updatedName,
            city: updatedCity,
          },
        });
        expect(response.ok()).toBeTruthy();
        const result = await response.json();
        expect(result.responseCode).toBe(200);
        expect(result.message).toMatch(/user updated!/i);
      });

      await test.step("Get the account and verify the updated details", async () => {
        const response = await request.get("/api/getUserDetailByEmail", {
          params: { email: account.email },
        });
        expect(response.ok()).toBeTruthy();
        const result = await response.json();
        expect(result.responseCode).toBe(200);
        expect(result.user).toEqual(
          expect.objectContaining({
            name: updatedName,
            email: account.email,
            city: updatedCity,
          }),
        );
      });

      await test.step("@AE-22 @API12 Delete the account and verify it can no longer log in", async () => {
        const deleteResult = await accountsApi.deleteAccount(
          account.email,
          account.password,
        );
        accountDeleted = deleteResult.responseCode === 200;
        expect(deleteResult.responseCode).toBe(200);
        expect(deleteResult.message).toMatch(/account deleted!/i);

        const loginAfterDelete = await accountsApi.verifyLogin(
          account.email,
          account.password,
        );
        expect(loginAfterDelete.responseCode).toBe(404);
        expect(loginAfterDelete.message).toMatch(/user not found!/i);
      });
    } catch (error) {
      testError = error;
      hasTestError = true;
    }

    let cleanupError: unknown;
    let hasCleanupError = false;
    if (accountCreated && !accountDeleted) {
      try {
        const cleanupResult = await accountsApi.deleteAccount(
          account.email,
          account.password,
        );
        if (cleanupResult.responseCode !== 200) {
          cleanupError = new Error(
            `Failed to clean up CRUD test account ${account.email}: ${cleanupResult.message}`,
          );
          hasCleanupError = true;
        }
      } catch (error) {
        cleanupError = error;
        hasCleanupError = true;
      }
    }

    if (hasTestError && hasCleanupError) {
      throw new AggregateError(
        [testError, cleanupError],
        "The API CRUD test and its account cleanup both failed",
      );
    }
    if (hasTestError) {
      throw testError;
    }
    if (hasCleanupError) {
      throw cleanupError;
    }
  });
});
