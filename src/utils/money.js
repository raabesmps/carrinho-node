/**
 * Dinheiro é guardado em CENTAVOS (números inteiros).
 * Em JavaScript, 0.1 + 0.2 === 0.30000000000000004; com centavos a conta sempre fecha.
 */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Converte reais (ex.: 20.99) em centavos (2099). */
export function toCents(reais) {
  const value = Number(reais);
  if (!Number.isFinite(value) || value < 0) throw new Error(`Valor inválido: ${reais}`);
  return Math.round(value * 100);
}

/** Formata centavos como moeda brasileira: 2099 → "R$ 20,99". */
export function formatBRL(cents) {
  // Intl usa espaço não separável depois do "R$"; trocamos por espaço comum para o terminal.
  return brl.format(cents / 100).replace(/ /g, ' ');
}

/** Aplica uma porcentagem sobre um valor em centavos, arredondando para o centavo mais próximo. */
export function percentOf(cents, percent) {
  return Math.round((cents * percent) / 100);
}
