import type { Locator, Page } from "@playwright/test";

interface SignupDetails {
  password: string;
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export class LoginPage {
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly signupGenderMaleRadio: Locator;
  readonly signupPasswordInput: Locator;
  readonly signupBirthDaySelect: Locator;
  readonly signupBirthMonthSelect: Locator;
  readonly signupBirthYearSelect: Locator;
  readonly signupFirstNameInput: Locator;
  readonly signupLastNameInput: Locator;
  readonly signupCompanyInput: Locator;
  readonly signupAddressInput: Locator;
  readonly signupCountrySelect: Locator;
  readonly signupStateInput: Locator;
  readonly signupCityInput: Locator;
  readonly signupZipcodeInput: Locator;
  readonly signupMobileNumberInput: Locator;
  readonly createAccountButton: Locator;

  constructor(private readonly page: Page) {
    // Automation Exercise renders both login and signup forms on /login
    this.loginEmailInput = page.locator('input[data-qa="login-email"]');
    this.loginPasswordInput = page.locator('input[data-qa="login-password"]');
    this.loginButton = page.locator('button[data-qa="login-button"]');

    this.signupNameInput = page.locator('input[data-qa="signup-name"]');
    this.signupEmailInput = page.locator('input[data-qa="signup-email"]');
    this.signupButton = page.locator('button[data-qa="signup-button"]');

    this.signupGenderMaleRadio = page.locator("#id_gender1");
    this.signupPasswordInput = page.locator("#password");
    this.signupBirthDaySelect = page.locator("#days");
    this.signupBirthMonthSelect = page.locator("#months");
    this.signupBirthYearSelect = page.locator("#years");
    this.signupFirstNameInput = page.locator('[data-qa="first_name"]');
    this.signupLastNameInput = page.locator('[data-qa="last_name"]');
    this.signupCompanyInput = page.locator('[data-qa="company"]');
    this.signupAddressInput = page.locator('[data-qa="address"]');
    this.signupCountrySelect = page.locator('[data-qa="country"]');
    this.signupStateInput = page.locator('[data-qa="state"]');
    this.signupCityInput = page.locator('[data-qa="city"]');
    this.signupZipcodeInput = page.locator('[data-qa="zipcode"]');
    this.signupMobileNumberInput = page.locator('[data-qa="mobile_number"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
  }

  async login(email: string, password: string): Promise<void> {
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
  }

  async startSignup(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
  }

  async completeSignup(details: SignupDetails): Promise<void> {
    await this.signupGenderMaleRadio.check();
    await this.signupPasswordInput.fill(details.password);
    await this.signupBirthDaySelect.selectOption("10");
    await this.signupBirthMonthSelect.selectOption("5");
    await this.signupBirthYearSelect.selectOption("1995");
    await this.signupFirstNameInput.fill(details.firstName);
    await this.signupLastNameInput.fill(details.lastName);
    await this.signupCompanyInput.fill(details.company);
    await this.signupAddressInput.fill(details.address);
    await this.signupCountrySelect.selectOption(details.country);
    await this.signupStateInput.fill(details.state);
    await this.signupCityInput.fill(details.city);
    await this.signupZipcodeInput.fill(details.zipcode);
    await this.signupMobileNumberInput.fill(details.mobileNumber);
    await this.createAccountButton.click();
  }
}
