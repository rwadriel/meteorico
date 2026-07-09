/* Seed inicial: admin + categorias e atividades de exemplo. */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  // Em produção, defina ADMIN_EMAIL e ADMIN_PASSWORD nas variáveis do Easypanel.
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@meteorico.com")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "meteorico123";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrador",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
    },
  });

  const monitoramento = await prisma.category.upsert({
    where: { name: "Monitoramento" },
    update: {},
    create: {
      name: "Monitoramento",
      description: "Acompanhamento de painéis e indicadores",
    },
  });

  const publicacao = await prisma.category.upsert({
    where: { name: "Publicação" },
    update: {},
    create: {
      name: "Publicação",
      description: "Conteúdos e postagens do dia",
    },
  });

  const count = await prisma.activity.count();
  if (count === 0) {
    await prisma.activity.create({
      data: {
        title: "Verificar painel de métricas",
        description:
          "Acessar o painel principal e conferir se todos os indicadores estão normais.",
        instructions:
          "1. Acesse o painel principal.\n2. Verifique se os dados foram atualizados.\n3. Confira alertas críticos.\n4. Registre qualquer problema nas observações.",
        priority: "HIGH",
        frequencyType: "DAILY",
        recommendedTime: "08:00",
        deadlineTime: "09:00",
        categoryId: monitoramento.id,
        createdById: admin.id,
        links: {
          create: [{ title: "Painel principal", url: "https://exemplo.com/dashboard" }],
        },
      },
    });

    await prisma.activity.create({
      data: {
        title: "Conferir publicação do dia",
        description: "Confirmar que o conteúdo do dia foi publicado corretamente.",
        priority: "CRITICAL",
        frequencyType: "DAILY",
        recommendedTime: "10:00",
        deadlineTime: "11:00",
        categoryId: publicacao.id,
        createdById: admin.id,
      },
    });

    await prisma.activity.create({
      data: {
        title: "Gerar relatório semanal",
        description: "Compilar os resultados da semana e enviar ao gestor.",
        priority: "MEDIUM",
        frequencyType: "WEEKLY_DAYS",
        weekDays: "5",
        recommendedTime: "16:00",
        deadlineTime: "18:00",
        categoryId: monitoramento.id,
        createdById: admin.id,
      },
    });
  }

  console.log(`Seed concluído. Admin: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
