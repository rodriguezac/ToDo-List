import { test, expect } from '@playwright/test';

const uid = () => Math.random().toString(36).slice(2, 8);

test.describe('ToDo List', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('text=To Do List', { timeout: 10_000 });
  });

  test('agregar tarea con botón', async ({ page }) => {
    const text = `Probar Playwright ${uid()}`;
    await page.getByPlaceholder('Añade una tarea :)').fill(text);
    await page.getByRole('button', { name: 'agregar tarea' }).click();

    const row = page.getByRole('region', { name: `tarea ${text}` }).last();
    await expect(row).toBeVisible();
  });

  test('agregar con Enter y no agrega vacíos', async ({ page }) => {
    // Enter vacío NO agrega
    await page.getByPlaceholder('Añade una tarea :)').press('Enter');

    const text = `Agregar con Enter ${uid()}`;
    const row = page.getByRole('region', { name: `tarea ${text}` });

    await expect(row).toHaveCount(0); // aún no existe
    await page.getByPlaceholder('Añade una tarea :)').fill(text);
    await page.getByPlaceholder('Añade una tarea :)').press('Enter');

    await expect(row.last()).toBeVisible(); // aparece el nuevo
  });

  test('toggle completa y descompleta (line-through)', async ({ page }) => {
   const text = `Tarea para completar ${uid()}`;
    await page.getByPlaceholder('Añade una tarea :)').fill(text);
    await page.getByRole('button', { name: 'agregar tarea' }).click();

    const row = page.getByRole('region', { name: `tarea ${text}` }).last();
    const label = row.locator('p').first();

    await row.click(); // ON
    await expect(label).toHaveClass(/line-through/);

    await row.click(); // OFF
    await expect(label).not.toHaveClass(/line-through/);
  });

  test('borrar una tarea', async ({ page }) => {
  const text = `Tarea temporal ${uid()}`;
  await page.getByPlaceholder('Añade una tarea :)').fill(text);
  await page.getByRole('button', { name: 'agregar tarea' }).click();

  // El <section> rotulado con la tarea (usa el último por si hay duplicados)
  const section = page.getByRole('region', { name: `tarea ${text}` }).last();
  await expect(section).toBeVisible();

  // El icono de borrar es hermano del <section>, no hijo → subir un nivel
  const rowContainer = section.locator('..');          // padre <div class="flex items-center ...">
  await rowContainer.getByRole('img', { name: 'borrar tarea' }).first().click();

  // La fila debe desaparecer
  await expect(section).toHaveCount(0);
  });

  test('accesibilidad básica: foco con Tab y labels presentes', async ({ page }) => {
    const text = `Accesibilidad ${uid()}`;
    await page.keyboard.press('Tab'); // input
    await page.getByLabel('nueva tarea').fill(text);
    await page.keyboard.press('Tab'); // botón
    await page.keyboard.press('Enter');

    await expect(page.getByRole('region', { name: `tarea ${text}` })).toBeVisible();
  });
});
