import { test, expect } from '@playwright/test';

test.describe('Learning Style Assessment - Question Management', () => {
  const baseUrl = 'https://appleaningassessmentdev-qa.azurewebsites.net';
  const username = 'peter.chang.3@pandarg.com';
  const password = 'dp*Xun62PECa';
  const impersonationUsername = 'cristina.dypiangco@pandarg.com';

  test.beforeEach(async ({ page }) => {
    // Navigate to the application
    await page.goto(baseUrl);
    
    // Wait for redirect to Okta login page
    await expect(page).toHaveURL(/pandarg\.oktapreview\.com/);
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  });

  test('should successfully login and access question management', async ({ page }) => {
    // Fill in login credentials
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    
    // Click sign in button
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    // Wait for redirect to application login page
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    
    // Fill in impersonation username
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    
    // Click log in button
    await page.getByRole('button', { name: 'Log In' }).click();
    
    // Wait for authentication to complete
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    
    // Verify user is logged in as Cristina Dypiangco
    await expect(page.getByText('Cristina Dypiangco')).toBeVisible();
    
    // Verify main page elements are present
    await expect(page.getByRole('heading', { name: 'Learning Style Assessment' })).toBeVisible();
    await expect(page.getByText('Discover Your Learning Preferences - Visual, Auditory, Kinesthetic, Solitary, Social, Multimodal')).toBeVisible();
  });

  test('should access question management page', async ({ page }) => {
    // Login first
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    
    // Click on Manage assessment questions button
    await page.getByRole('button', { name: 'Manage assessment questions' }).click();
    
    // Verify we're on the question management page
    await expect(page).toHaveURL(/main\/maintenance/);
    await expect(page.getByRole('heading', { name: 'Learning Style Assessment - Question Management' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Manage Assessment Questions' })).toBeVisible();
    
    // Verify question management elements are present
    await expect(page.getByRole('textbox', { name: 'Search Questions' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Add New Question' })).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
  });

  test('should display assessment questions in table', async ({ page }) => {
    // Login and navigate to question management
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    await page.getByRole('button', { name: 'Manage assessment questions' }).click();
    
    await expect(page).toHaveURL(/main\/maintenance/);
    
    // Wait for questions to load
    await expect(page.getByRole('table')).toBeVisible();
    
    // Verify table headers are present
    await expect(page.getByRole('columnheader', { name: 'ID' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'QUESTION TEXT' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'OPTIONS PREVIEW' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'LEARNING TYPES' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'CREATED' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'ACTIONS' })).toBeVisible();
    
    // Verify at least one question row is displayed
    const questionRows = page.locator('tbody tr');
    await expect(questionRows).toHaveCountGreaterThan(0);
    
    // Verify learning types are displayed correctly
    await expect(page.getByText('VISUAL')).toBeVisible();
    await expect(page.getByText('AUDITORY')).toBeVisible();
    await expect(page.getByText('KINESTHETIC')).toBeVisible();
    await expect(page.getByText('SOLITARY')).toBeVisible();
    await expect(page.getByText('SOCIAL')).toBeVisible();
  });

  test('should search questions by text', async ({ page }) => {
    // Login and navigate to question management
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    await page.getByRole('button', { name: 'Manage assessment questions' }).click();
    
    await expect(page).toHaveURL(/main\/maintenance/);
    
    // Search for questions containing "menu"
    await page.getByRole('textbox', { name: 'Search Questions' }).fill('menu');
    await page.getByRole('button', { name: 'Search' }).click();
    
    // Verify search results are filtered
    const questionRows = page.locator('tbody tr');
    await expect(questionRows).toHaveCountGreaterThan(0);
    
    // Verify that the displayed question contains the search term
    await expect(page.getByText(/menu/i)).toBeVisible();
  });

  test('should open add new question modal', async ({ page }) => {
    // Login and navigate to question management
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    await page.getByRole('button', { name: 'Manage assessment questions' }).click();
    
    await expect(page).toHaveURL(/main\/maintenance/);
    
    // Click Add New Question button
    await page.getByRole('button', { name: '+ Add New Question' }).click();
    
    // Verify modal is opened
    await expect(page.getByRole('heading', { name: 'Add New Question' })).toBeVisible();
    
    // Verify form elements are present
    await expect(page.getByRole('textbox', { name: 'Enter the assessment question here...' })).toBeVisible();
    await expect(page.getByText('*Answer Options')).toBeVisible();
    await expect(page.getByText('(5 options required - one for each learning style):')).toBeVisible();
    
    // Verify all 5 option textboxes are present
    const optionTextboxes = page.locator('input[placeholder="Enter option text..."]');
    await expect(optionTextboxes).toHaveCount(5);
    
    // Verify learning style labels
    await expect(page.getByText('Visual')).toBeVisible();
    await expect(page.getByText('Auditory')).toBeVisible();
    await expect(page.getByText('Kinesthetic')).toBeVisible();
    await expect(page.getByText('Solitary')).toBeVisible();
    await expect(page.getByText('Social')).toBeVisible();
    
    // Verify action buttons
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save Question' })).toBeVisible();
    
    // Close modal
    await page.getByRole('button', { name: '×' }).click();
    
    // Verify modal is closed
    await expect(page.getByRole('heading', { name: 'Add New Question' })).not.toBeVisible();
  });

  test('should navigate back to assessment page', async ({ page }) => {
    // Login and navigate to question management
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    await page.getByRole('button', { name: 'Manage assessment questions' }).click();
    
    await expect(page).toHaveURL(/main\/maintenance/);
    
    // Click Return to assessment page button
    await page.getByRole('button', { name: 'Return to assessment page' }).click();
    
    // Verify we're back on the main assessment page
    await expect(page).toHaveURL(/main\/welcome/);
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.getByRole('textbox', { name: 'Username' }).fill(username);
    await page.getByRole('textbox', { name: 'Password' }).fill(password);
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await page.getByRole('textbox', { name: 'Impersonation Username' }).fill(impersonationUsername);
    await page.getByRole('button', { name: 'Log In' }).click();
    
    await expect(page.getByRole('heading', { name: 'Welcome to Learning Style Assessment' })).toBeVisible();
    
    // Click logout button
    await page.getByRole('button', { name: 'Log out of application' }).click();
    
    // Verify we're back at the login page
    await expect(page).toHaveURL(/appleaningassessmentdev-qa\.azurewebsites\.net/);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  });
});
