import { test, expect } from '@playwright/test';

test('validar bloqueio de receita para menor de idade na tela', async ({ page }) => {
  // Simula a navegação para a página de cadastro
  await page.goto('http://localhost:3000/cadastro');

  // Preenche os campos
  await page.fill('input[name="nome"]', 'Usuario Teste');
  await page.fill('input[name="idade"]', '16');
  await page.selectOption('select[name="tipo"]', 'Receita');

  // Clica no botão de salvar
  await page.click('button#btn-salvar');

  // Valida se a mensagem de erro aparece na tela
  const mensagemErro = page.locator('.alert-danger');
  await expect(mensagemErro).toContainText('Menor de idade não pode ter receita');
});