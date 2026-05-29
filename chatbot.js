<<<<<<< HEAD
const qrcode = require("qrcode-terminal");
const QRCode = require("qrcode");
const fetch = require("node-fetch");
const express = require("express");

const {
  Client,
  MessageMedia,
  LocalAuth
} = require("whatsapp-web.js");

// ==========================
// EXPRESS
// ==========================
const app = express();

app.use(express.json());

// ==========================
// CLIENTE WHATSAPP
// ==========================
const client = new Client({

  authStrategy: new LocalAuth(),

  puppeteer: {

    headless: true,

    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu"
    ]
  }
});

// ==========================
// QR CODE
// ==========================
client.on("qr", (qr) => {

  console.log("📲 Escaneie o QR Code:");

  qrcode.generate(qr, {
    small: true
  });
});

// ==========================
// READY
// ==========================
client.on("ready", () => {

  console.log("✅ Bot conectado!");
});

// ==========================
// INICIAR
// ==========================
client.initialize();

// ==========================
// TESTE ONLINE
// ==========================
app.get("/", (req, res) => {

  res.send("BOT ONLINE");
});

// ==========================
// WEBHOOK PIX
// ==========================
app.post("/webhook", async (req, res) => {

  try {

    console.log(
      "Webhook recebido:",
      req.body
    );

    const data = req.body;

    // ==========================
    // PAGAMENTO APROVADO
    // ==========================
    if (
      data.status === "PAID" ||
      data.status === "APPROVED" ||
      data.status === "approved"
    ) {

      const telefone =
        data.customer.phone
          .replace(/\D/g, "");

      const numero =
        telefone + "@c.us";

      await client.sendMessage(

        numero,

`❤️ PAGAMENTO APROVADO ❤️

Recebemos seu pagamento com sucesso! 💝

Sua cesta especial já está sendo preparada com muito carinho para tornar esse momento inesquecível ✨

📦 As informações do pedido e atualização da entrega serão enviadas no seu e-mail cadastrado.

Agradecemos pela preferência e confiança em nossa loja ❤️`
      );
    }

    res.sendStatus(200);

  } catch (err) {

    console.log(
      "Erro webhook:",
      err
    );

    res.sendStatus(500);
  }
});

// ==========================
// PORTA
// ==========================
const PORT =
  process.env.PORT || 3000;

app.listen(PORT, () => {

  console.log(
    `✅ Webhook rodando na porta ${PORT}`
  );
});

// ==========================
// PEDIDOS
// ==========================
const pedidos = {};

// ==========================
// DELAY
// ==========================
const delay = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

// ==========================
// TYPING
// ==========================
const typing = async (chat) => {

  await chat.sendStateTyping();

  await delay(2000);
};

// ==========================
// VALIDAR CPF
// ==========================
function validarCPF(cpf) {

  cpf = cpf.replace(/\D/g, "");

  if (cpf.length !== 11) return false;

  if (/^(\d)\1+$/.test(cpf)) return false;

  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {

    soma += parseInt(
      cpf.substring(i - 1, i)
    ) * (11 - i);
  }

  resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) {
    resto = 0;
  }

  if (
    resto !== parseInt(
      cpf.substring(9, 10)
    )
  ) {
    return false;
  }

  soma = 0;

  for (let i = 1; i <= 10; i++) {

    soma += parseInt(
      cpf.substring(i - 1, i)
    ) * (12 - i);
  }

  resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) {
    resto = 0;
  }

  if (
    resto !== parseInt(
      cpf.substring(10, 11)
    )
  ) {
    return false;
  }

  return true;
}

// ==========================
// PRODUTOS
// ==========================
const produtos = {

  mini: [
    {
      nome: "Mini Cesta Doce Amor",

      valor: 39.90,

      imagem:
        "https://c704189a-112a-458e-8acf-5f813bf4f54d.lovableproject.com/src/assets/cesta-mini-doce-amor.jpg"
    }
  ]
};

// ==========================
// MENSAGENS
// ==========================
client.on("message", async (msg) => {

  try {

    if (
      !msg.from ||
      msg.from.endsWith("@g.us")
    ) {
      return;
    }

    const chat = await msg.getChat();

    const texto = msg.body
      ? msg.body.trim()
      : "";

    const textoLower =
      texto.toLowerCase();

    // ==========================
    // REINICIAR PEDIDO
    // ==========================
    if (
      textoLower === "inicio" ||
      textoLower === "início" ||
      textoLower === "voltar ao inicio" ||
      textoLower === "voltar ao início" ||
      textoLower === "fazer outro pedido" ||
      textoLower === "quero fazer outro pedido" ||
      textoLower === "quero trocar" ||
      textoLower === "trocar"
    ) {

      pedidos[msg.from] = {
        etapa: "grupo"
      };

      await typing(chat);

      await client.sendMessage(

        msg.from,

`🔄 Pedido reiniciado!

Escolha uma opção:

1️⃣ Mini Cestas`
      );

      return;
    }

    let pedido = pedidos[msg.from];

    // ==========================
    // INICIO
    // ==========================
    if (!pedido) {

      pedidos[msg.from] = {
        etapa: "menu"
      };

      pedido = pedidos[msg.from];
    }

    // ==========================
    // MENU
    // ==========================
    if (pedido.etapa === "menu") {

      if (
        textoLower === "oi" ||
        textoLower === "olá" ||
        textoLower === "ola"
      ) {

        const contact =
          await msg.getContact();

        const nome = contact.pushname
          ? contact.pushname.split(" ")[0]
          : "cliente";

        await typing(chat);

        await client.sendMessage(

          msg.from,

`💝 Olá ${nome}! Seja bem-vindo(a)

Escolha uma opção:

1️⃣ Mini Cestas`
        );

        pedido.etapa = "grupo";
      }

      return;
    }

    // ==========================
    // GRUPO
    // ==========================
    if (pedido.etapa === "grupo") {

      if (texto === "1") {

        pedido.tipo = "mini";

        pedido.etapa = "produto";

        let lista =
          "💝 MINI CESTAS 💝\n\n";

        produtos.mini.forEach((p, i) => {

          lista +=
`${i + 1}️⃣ ${p.nome}
💰 R$ ${p.valor.toFixed(2)}

`;
        });

        lista +=
          "Digite o número do produto.";

        await client.sendMessage(
          msg.from,
          lista
        );

        return;
      }

      await client.sendMessage(

        msg.from,

`❌ Escolha apenas:

1️⃣ Mini Cestas`
      );

      return;
    }

    // ==========================
    // PRODUTO
    // ==========================
    if (pedido.etapa === "produto") {

      const lista =
        produtos[pedido.tipo];

      const index =
        Number(texto) - 1;

      if (!lista[index]) {

        await client.sendMessage(
          msg.from,
          "❌ Produto inválido."
        );

        return;
      }

      pedido.produto =
        lista[index];

      try {

        const media =
          await MessageMedia.fromUrl(
            pedido.produto.imagem
          );

        await client.sendMessage(

          msg.from,

          media,

          {
            caption:

`🛒 ${pedido.produto.nome}

💰 Valor:
R$ ${pedido.produto.valor.toFixed(2)}`
          }
        );

      } catch (err) {

        console.log(
          "Erro imagem:",
          err
        );
      }

      pedido.etapa = "nome";

      await client.sendMessage(
        msg.from,
        "👤 Digite seu nome completo:"
      );

      return;
    }

    // ==========================
    // NOME
    // ==========================
    if (pedido.etapa === "nome") {

      pedido.nome = texto;

      pedido.etapa = "cpf";

      await client.sendMessage(
        msg.from,
        "📄 Digite seu CPF:"
      );

      return;
    }

    // ==========================
    // CPF
    // ==========================
    if (pedido.etapa === "cpf") {

      const cpf =
        texto.replace(/\D/g, "");

      if (!validarCPF(cpf)) {

        await client.sendMessage(
          msg.from,
          "❌ CPF inválido."
        );

        return;
      }

      pedido.cpf = cpf;

      pedido.etapa = "email";

      await client.sendMessage(
        msg.from,
        "📧 Digite seu email:"
      );

      return;
    }

    // ==========================
    // EMAIL
    // ==========================
    if (pedido.etapa === "email") {

      pedido.email = texto;

      pedido.etapa = "cep";

      await client.sendMessage(
        msg.from,
        "📍 Digite seu CEP:"
      );

      return;
    }

    // ==========================
    // CEP
    // ==========================
    if (pedido.etapa === "cep") {

      const cep =
        texto.replace(/\D/g, "");

      if (cep.length !== 8) {

        await client.sendMessage(
          msg.from,
          "❌ CEP inválido."
        );

        return;
      }

      try {

        const responseCep =
          await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
          );

        const dadosCep =
          await responseCep.json();

        if (dadosCep.erro) {

          await client.sendMessage(
            msg.from,
            "❌ CEP não encontrado."
          );

          return;
        }

        pedido.cep = cep;

        pedido.cidade =
          dadosCep.localidade;

        pedido.estado =
          dadosCep.uf;

        pedido.bairro =
          dadosCep.bairro;

        pedido.etapa = "rua";

        await client.sendMessage(

          msg.from,

`✅ CEP localizado!

🏙 Cidade:
${dadosCep.localidade}

🗺 Estado:
${dadosCep.uf}

📌 Bairro:
${dadosCep.bairro}

🏠 Digite Rua + Número`
        );

      } catch (err) {

        console.log(err);

        await client.sendMessage(
          msg.from,
          "❌ Erro ao consultar CEP."
        );
      }

      return;
    }

    // ==========================
    // RUA
    // ==========================
    if (pedido.etapa === "rua") {

      pedido.rua = texto;

      pedido.etapa = "pix";

      await client.sendMessage(

        msg.from,

`📋 RESUMO DO PEDIDO

👤 ${pedido.nome}

📄 ${pedido.cpf}

📧 ${pedido.email}

📍 CEP:
${pedido.cep}

🏙 Cidade:
${pedido.cidade}

🗺 Estado:
${pedido.estado}

📌 Bairro:
${pedido.bairro}

🏠 Endereço:
${pedido.rua}

🛒 ${pedido.produto.nome}

💰 Valor:
R$ ${pedido.produto.valor.toFixed(2)}

⏳ Gerando PIX...`
      );

      const valorCentavos =
        Math.round(
          pedido.produto.valor * 100
        );

      // ==========================
      // GERAR PIX
      // ==========================
      const response =
        await fetch(

"https://www.pagamentos-seguros.app/api-pix/-A17RXdGosFbJIE4a6B8_DrnJq6BOpz9pzDifqZibl2S2kKLzwagFu7HVKCCIHhogQwNuhR8UOIiYmWAuiwEsg",

          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

              amount:
                valorCentavos,

              paymentMethod:
                "PIX",

              webhookUrl:
"https://bellacestasbot.onrender.com/webhook",

              customer: {

                name:
                  pedido.nome,

                email:
                  pedido.email,

                phone: msg.from
                  .replace(
                    "@c.us",
                    ""
                  )
                  .replace(
                    /\D/g,
                    ""
                  )
                  .slice(-11),

                document:
                  pedido.cpf
              },

              item: {

                title:
                  pedido.produto.nome,

                quantity: 1,

                price:
                  valorCentavos
              }
            })
          }
        );

      const pix =
        await response.json();

      console.log(
        "PIX:",
        pix
      );

      const pixCode =
        pix.pixCode;

      if (!pixCode) {

        await client.sendMessage(

          msg.from,

`❌ Erro ao gerar PIX.

Tente novamente.`
        );

        return;
      }

      // ==========================
      // QR CODE
      // ==========================
      const qr =
        await QRCode.toDataURL(
          pixCode
        );

      const media =
        new MessageMedia(
          "image/png",
          qr.split(",")[1]
        );

      await client.sendMessage(

        msg.from,

        media,

        {
          caption:

`💳 PIX GERADO

📌 Copie ou escaneie o QR Code.

💝 Seu pedido está reservado aguardando a confirmação do pagamento.

Assim que realizar o PIX, envie a mensagem abaixo para continuarmos seu atendimento 👇

✅ JÁ PAGUEI

📋 PIX COPIA E COLA:

${pixCode}`
        }
      );

      pedido.etapa =
        "aguardando_pagamento";

      return;
    }

    // ==========================
    // AGUARDANDO PAGAMENTO
    // ==========================
    if (
      pedido.etapa ===
      "aguardando_pagamento"
    ) {

      if (
        textoLower.includes(
          "já paguei"
        ) ||

        textoLower.includes(
          "ja paguei"
        )
      ) {

        await client.sendMessage(

          msg.from,

`⏳ Estamos verificando seu pagamento.

Seu pedido será confirmado automaticamente.`
        );

        return;
      }

      await client.sendMessage(

        msg.from,

`💝 Seu pedido está reservado aguardando a confirmação do pagamento.

Assim que realizar o PIX, envie a mensagem abaixo para continuarmos seu atendimento 👇

✅ JÁ PAGUEI`
      );

      return;
    }

  } catch (err) {

    console.log(err);

    try {

      await client.sendMessage(

        msg.from,

`❌ Ocorreu um erro interno.`
      );

    } catch (e) {}
  }
=======
const qrcode = require("qrcode-terminal");
const QRCode = require("qrcode");
const fetch = require("node-fetch");

const {
  Client,
  MessageMedia,
  LocalAuth
} = require("whatsapp-web.js");

// ==========================
// CLIENTE WHATSAPP
// ==========================
const client = new Client({
  authStrategy: new LocalAuth(),

  puppeteer: {
    headless: true,

    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu"
    ]
  }
});

// ==========================
// QR CODE
// ==========================
client.on("qr", (qr) => {

  console.log("📲 Escaneie o QR Code:");

  qrcode.generate(qr, {
    small: true
  });
});

// ==========================
// READY
// ==========================
client.on("ready", () => {

  console.log("✅ Bot conectado!");
});

// ==========================
// INICIAR
// ==========================
client.initialize();

// ==========================
// PEDIDOS
// ==========================
const pedidos = {};

// ==========================
// DELAY
// ==========================
const delay = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

// ==========================
// TYPING
// ==========================
const typing = async (chat) => {

  await chat.sendStateTyping();

  await delay(2000);
};

// ==========================
// VALIDADOR CPF
// ==========================
function validarCPF(cpf) {

  cpf = cpf.replace(/\D/g, "");

  if (cpf.length !== 11) return false;

  if (/^(\d)\1+$/.test(cpf)) return false;

  let soma = 0;
  let resto;

  for (let i = 1; i <= 9; i++) {

    soma += parseInt(
      cpf.substring(i - 1, i)
    ) * (11 - i);
  }

  resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) {
    resto = 0;
  }

  if (
    resto !== parseInt(
      cpf.substring(9, 10)
    )
  ) {
    return false;
  }

  soma = 0;

  for (let i = 1; i <= 10; i++) {

    soma += parseInt(
      cpf.substring(i - 1, i)
    ) * (12 - i);
  }

  resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) {
    resto = 0;
  }

  if (
    resto !== parseInt(
      cpf.substring(10, 11)
    )
  ) {
    return false;
  }

  return true;
}

// ==========================
// PRODUTOS
// ==========================
const produtos = {

  mini: [
    {
      nome: "Mini Cesta Doce Amor",

      valor: 39.90,

      imagem:
        "https://c704189a-112a-458e-8acf-5f813bf4f54d.lovableproject.com/src/assets/cesta-mini-doce-amor.jpg"
    }
  ]
};

// ==========================
// MENSAGENS
// ==========================
client.on("message", async (msg) => {

  try {

    // IGNORA GRUPOS
    if (
      !msg.from ||
      msg.from.endsWith("@g.us")
    ) {
      return;
    }

    const chat = await msg.getChat();

    const texto = msg.body
      ? msg.body.trim()
      : "";

    // ==========================
    // COMANDOS VOLTAR INÍCIO
    // ==========================
    const textoLower = texto.toLowerCase();

    if (
      textoLower === "inicio" ||
      textoLower === "início" ||
      textoLower === "voltar ao inicio" ||
      textoLower === "voltar ao início" ||
      textoLower === "fazer outro pedido" ||
      textoLower === "quero fazer outro pedido" ||
      textoLower === "quero trocar" ||
      textoLower === "trocar"
    ) {

      pedidos[msg.from] = {
        etapa: "grupo"
      };

      await typing(chat);

      await client.sendMessage(
        msg.from,

`🔄 Pedido reiniciado!

Escolha uma opção:

1️⃣ Mini Cestas`
      );

      return;
    }

    let pedido = pedidos[msg.from];

    // ==========================
    // INICIA PEDIDO
    // ==========================
    if (!pedido) {

      pedidos[msg.from] = {
        etapa: "menu"
      };

      pedido = pedidos[msg.from];
    }

    // ==========================
    // MENU
    // ==========================
    if (pedido.etapa === "menu") {

      if (
        textoLower === "oi" ||
        textoLower === "olá" ||
        textoLower === "ola"
      ) {

        const contact =
          await msg.getContact();

        const nome = contact.pushname
          ? contact.pushname.split(" ")[0]
          : "cliente";

        await typing(chat);

        await client.sendMessage(
          msg.from,

`💝 Olá ${nome}! Seja bem-vindo(a)

Escolha uma opção:

1️⃣ Mini Cestas`
        );

        pedido.etapa = "grupo";
      }

      return;
    }

    // ==========================
    // ESCOLHA GRUPO
    // ==========================
    if (pedido.etapa === "grupo") {

      if (texto === "1") {

        pedido.tipo = "mini";

        pedido.etapa = "produto";

        let lista =
          "💝 MINI CESTAS 💝\n\n";

        produtos.mini.forEach((p, i) => {

          lista +=
`${i + 1}️⃣ ${p.nome}
💰 R$ ${p.valor.toFixed(2)}

`;
        });

        lista +=
          "Digite o número do produto.";

        await client.sendMessage(
          msg.from,
          lista
        );

        return;
      }

      await client.sendMessage(
        msg.from,

`❌ Escolha apenas:

1️⃣ Mini Cestas`
      );

      return;
    }

    // ==========================
    // ESCOLHA PRODUTO
    // ==========================
    if (pedido.etapa === "produto") {

      const lista =
        produtos[pedido.tipo];

      const index =
        Number(texto) - 1;

      if (!lista[index]) {

        await client.sendMessage(
          msg.from,
          "❌ Produto inválido."
        );

        return;
      }

      pedido.produto = lista[index];

      // ==========================
      // ENVIA FOTO
      // ==========================
      try {

        const media =
          await MessageMedia.fromUrl(
            pedido.produto.imagem
          );

        await client.sendMessage(
          msg.from,
          media,
          {
            caption:

`🛒 ${pedido.produto.nome}

💰 Valor:
R$ ${pedido.produto.valor.toFixed(2)}`
          }
        );

      } catch (err) {

        console.log(
          "Erro imagem:",
          err
        );
      }

      pedido.etapa = "nome";

      await client.sendMessage(
        msg.from,
        "👤 Digite seu nome completo:"
      );

      return;
    }

    // ==========================
    // NOME
    // ==========================
    if (pedido.etapa === "nome") {

      if (texto.length < 3) {

        await client.sendMessage(
          msg.from,
          "❌ Nome inválido."
        );

        return;
      }

      pedido.nome = texto;

      pedido.etapa = "cpf";

      await client.sendMessage(
        msg.from,
        "📄 Digite seu CPF:"
      );

      return;
    }

    // ==========================
    // CPF
    // ==========================
    if (pedido.etapa === "cpf") {

      const cpf =
        texto.replace(/\D/g, "");

      if (!validarCPF(cpf)) {

        await client.sendMessage(
          msg.from,
          "❌ CPF inválido."
        );

        return;
      }

      pedido.cpf = cpf;

      pedido.etapa = "email";

      await client.sendMessage(
        msg.from,
        "📧 Digite seu email:"
      );

      return;
    }

    // ==========================
    // EMAIL
    // ==========================
    if (pedido.etapa === "email") {

      const emailValido =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailValido.test(texto)) {

        await client.sendMessage(
          msg.from,
          "❌ Email inválido."
        );

        return;
      }

      pedido.email = texto;

      pedido.etapa = "cep";

      await client.sendMessage(
        msg.from,
        "📍 Digite seu CEP:"
      );

      return;
    }

    // ==========================
    // CEP
    // ==========================
    if (pedido.etapa === "cep") {

      const cep =
        texto.replace(/\D/g, "");

      if (cep.length !== 8) {

        await client.sendMessage(
          msg.from,
          "❌ CEP inválido."
        );

        return;
      }

      try {

        const responseCep =
          await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
          );

        const dadosCep =
          await responseCep.json();

        if (dadosCep.erro) {

          await client.sendMessage(
            msg.from,
            "❌ CEP não encontrado."
          );

          return;
        }

        pedido.cep = cep;

        pedido.cidade =
          dadosCep.localidade;

        pedido.estado =
          dadosCep.uf;

        pedido.bairro =
          dadosCep.bairro;

        pedido.etapa = "rua";

        await client.sendMessage(
          msg.from,

`✅ CEP localizado!

🏙 Cidade:
${dadosCep.localidade}

🗺 Estado:
${dadosCep.uf}

📌 Bairro:
${dadosCep.bairro}

🏠 Digite Rua + Número`
        );

        return;

      } catch (err) {

        console.log(err);

        await client.sendMessage(
          msg.from,
          "❌ Erro ao consultar CEP."
        );

        return;
      }
    }

    // ==========================
    // RUA
    // ==========================
    if (pedido.etapa === "rua") {

      if (texto.length < 5) {

        await client.sendMessage(
          msg.from,
          "❌ Endereço inválido."
        );

        return;
      }

      pedido.rua = texto;

      pedido.etapa = "pix";

      await typing(chat);

      // ==========================
      // RESUMO
      // ==========================
      await client.sendMessage(
        msg.from,

`📋 RESUMO DO PEDIDO

👤 ${pedido.nome}

📄 ${pedido.cpf}

📧 ${pedido.email}

📍 CEP:
${pedido.cep}

🏙 Cidade:
${pedido.cidade}

🗺 Estado:
${pedido.estado}

📌 Bairro:
${pedido.bairro}

🏠 Endereço:
${pedido.rua}

🛒 ${pedido.produto.nome}

💰 Valor:
R$ ${pedido.produto.valor.toFixed(2)}

⏳ Gerando PIX...`
      );

      // ==========================
      // VALOR CENTAVOS
      // ==========================
      const valorCentavos =
        Math.round(
          pedido.produto.valor * 100
        );

      // ==========================
      // REQUISIÇÃO PIX
      // ==========================
      const response =
        await fetch(
          "https://www.pagamentos-seguros.app/api-pix/_Ov05CB0jYX9GwVq0p6droCjFkZ0G1Vtocas_JmIebJdvhJ4Ln6m6-pH7dUUn7fwtlXeZW6DwJ2JcXU4EQOgcA",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({

              amount:
                valorCentavos,

              paymentMethod:
                "PIX",

              customer: {

                name:
                  pedido.nome,

                email:
                  pedido.email,

                phone: msg.from
                  .replace(
                    "@c.us",
                    ""
                  )
                  .replace(
                    /\D/g,
                    ""
                  )
                  .slice(-11),

                document:
                  pedido.cpf
              },

              item: {

                title:
                  pedido.produto.nome,

                quantity: 1,

                price:
                  valorCentavos
              }
            })
          }
        );

      const pix =
        await response.json();

      console.log(
        "PIX:",
        pix
      );

      const pixCode =
        pix.pixCode;

      // ==========================
      // ERRO PIX
      // ==========================
      if (!pixCode) {

        await client.sendMessage(
          msg.from,

`❌ Erro ao gerar PIX.

Tente novamente.`
        );

        return;
      }

      // ==========================
      // QR CODE
      // ==========================
      const qr =
        await QRCode.toDataURL(
          pixCode
        );

      const media =
        new MessageMedia(
          "image/png",
          qr.split(",")[1]
        );

      await client.sendMessage(
        msg.from,
        media,
        {
          caption:

`💳 PIX GERADO

📌 Copie ou escaneie o QR Code.

✅ Após pagar envie:

JÁ PAGUEI

📋 PIX COPIA E COLA:

${pixCode}`
        }
      );

      pedido.etapa =
        "aguardando_pagamento";

      return;
    }

    // ==========================
    // PAGAMENTO
    // ==========================
    if (
      pedido.etapa ===
      "aguardando_pagamento"
    ) {

      if (
        textoLower.includes(
          "já paguei"
        ) ||

        textoLower.includes(
          "ja paguei"
        )
      ) {

        await client.sendMessage(
          msg.from,

`⏳ Estamos verificando seu pagamento.

Seu pedido será confirmado automaticamente.`
        );

        return;
      }

      await client.sendMessage(
        msg.from,

`💬 Após o pagamento envie:

✅ JÁ PAGUEI`
      );

      return;
    }

  } catch (err) {

    console.log(err);

    try {

      await client.sendMessage(
        msg.from,

`❌ Ocorreu um erro interno.`
      );

    } catch (e) {}
  }
>>>>>>> d7ad8a7f2272cca87f3b8e54c95720ca59345420
});