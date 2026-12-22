import assert from "node:assert/strict";
import test from "node:test";
import { lojaInfoSeed, produtosSeed } from "@/data/produtos-seed";
import { jsonLdLoja } from "./jsonld";
import { absoluteUrl } from "./site";

test("publica a confeitaria com identidade e URLs canônicas", () => {
  const json = JSON.parse(jsonLdLoja(lojaInfoSeed, produtosSeed));

  assert.equal(json["@type"], "Bakery");
  assert.equal(json["@id"], absoluteUrl("/#business"));
  assert.equal(json.url, absoluteUrl());
  assert.equal(json.logo, absoluteUrl("/produtos/logo-doces-da-pati.png"));
  assert.equal(json.image, absoluteUrl("/compartilhamento-pati-v3.jpg"));
});

test("não inventa localização ou horário estruturado", () => {
  const json = JSON.parse(jsonLdLoja(lojaInfoSeed, produtosSeed));

  assert.equal(json.address.streetAddress, undefined);
  assert.equal(json.geo, undefined);
  assert.equal(json.openingHoursSpecification, undefined);
});

test("lista o cardápio com preço em reais e deixa de fora o que não está à venda", () => {
  const [disponivel, consulta, inativo] = produtosSeed;
  const json = JSON.parse(
    jsonLdLoja(lojaInfoSeed, [
      { ...disponivel, preco: 1500 },
      { ...consulta, preco: 0 },
      { ...inativo, ativo: false },
    ]),
  );

  const itens = json.hasMenu.hasMenuItem;
  assert.deepEqual(itens.map((item: { name: string }) => item.name), [disponivel.nome, consulta.nome]);
  assert.deepEqual(itens[0].offers, { "@type": "Offer", price: "15.00", priceCurrency: "BRL" });
  assert.equal(itens[1].offers, undefined);
});

test("não informa preço único quando algum sabor custa mais", () => {
  const produto = { ...produtosSeed[0], sabores: ["Ninho"], precoAdicionalPorSabor: { Ninho: 200 } };
  const json = JSON.parse(jsonLdLoja(lojaInfoSeed, [produto]));

  assert.equal(json.hasMenu.hasMenuItem[0].offers, undefined);
});

test("não deixa um texto do admin fechar a tag do script", () => {
  const nome = "</script><script>alert(1)</script>";
  const saida = jsonLdLoja({ ...lojaInfoSeed, nome }, produtosSeed);

  assert.ok(!saida.includes("<"));
  assert.equal(JSON.parse(saida).name, nome);
});
