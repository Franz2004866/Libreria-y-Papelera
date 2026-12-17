import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("VelvetDemo!2026", 10);

  const demoUsers = [
    {
      email: "admin@velvetpaper.local",
      firstName: "Admin",
      lastName: "Velvet",
      role: Role.ADMIN,
      termsAccepted: true,
    },
    {
      email: "operador@velvetpaper.local",
      firstName: "Operador",
      lastName: "Despacho",
      role: Role.OPERATOR,
      termsAccepted: true,
    },
    {
      email: "cliente@velvetpaper.local",
      firstName: "Cliente",
      lastName: "Demo",
      role: Role.CUSTOMER,
      termsAccepted: true,
    },
  ];

  for (const u of demoUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { role: u.role, firstName: u.firstName, lastName: u.lastName },
      create: { ...u, passwordHash },
    });
  }

  const catalog = [
    {
      name: "Cuadernos y libretas",
      description: "Cuadernos artesanales, libretas de notas y agendas.",
      products: [
        {
          name: "Cuaderno Velvet A5",
          description: "Cuaderno A5 de tapa dura aterciopelada, 100 hojas de 100g.",
          featured: true,
          variants: [
            { sku: "VP-CUA-001", name: "Rayado", attributes: { color: "Vino", hojas: 100 }, price: "35.00", stock: 20 },
            { sku: "VP-CUA-002", name: "Punteado", attributes: { color: "Malva", hojas: 100 }, price: "38.00", stock: 14 },
          ],
        },
        {
          name: "Agenda Creativa 2027",
          description: "Planificador semanal con separadores mensuales y bolsillo interior.",
          featured: true,
          variants: [
            { sku: "VP-AGE-001", name: "Lila", attributes: { formato: "A5" }, price: "60.00", stock: 12 },
          ],
        },
      ],
    },
    {
      name: "Útiles escolares",
      description: "Instrumentos de escritura, subrayado y organización.",
      products: [
        {
          name: "Set de bolígrafos pastel",
          description: "Pack de 6 bolígrafos tinta gel de secado rápido 0.5 mm.",
          featured: false,
          variants: [
            { sku: "VP-BOL-001", name: "Tonos Pastel x6", attributes: { punta: "0.5mm" }, price: "18.00", stock: 30 },
          ],
        },
        {
          name: "Marcadores decorativos",
          description: "Resaltadores punta biselada de baja saturación.",
          featured: false,
          variants: [
            { sku: "VP-MAR-001", name: "Multicolor x8", attributes: { tipo: "Biselado" }, price: "25.00", stock: 15 },
          ],
        },
      ],
    },
    {
      name: "Libros",
      description: "Lectura literaria, ensayos y guías académicas.",
      products: [
        {
          name: "Introducción a la lectura",
          description: "Edición ilustrada ideal para estudiantes y clubes de lectura.",
          featured: false,
          variants: [
            { sku: "VP-LIB-001", name: "Tapa blanda", attributes: { paginas: 210 }, price: "75.00", stock: 8 },
          ],
        },
      ],
    },
    {
      name: "Papelería creativa",
      description: "Stickers, washi tapes y accesorios para journaling.",
      products: [
        {
          name: "Kit de stickers botánicos",
          description: "4 láminas troqueladas resistentes al agua.",
          featured: true,
          variants: [
            { sku: "VP-STI-001", name: "Flores", attributes: { laminas: 4 }, price: "22.00", stock: 25 },
          ],
        },
      ],
    },
  ];

  for (const catData of catalog) {
    const category = await prisma.category.upsert({
      where: { name: catData.name },
      update: { description: catData.description, active: true },
      create: { name: catData.name, description: catData.description, active: true },
    });

    for (const prodData of catalog.find((c) => c.name === catData.name).products) {
      let product = await prisma.product.findFirst({
        where: { name: prodData.name, categoryId: category.id },
      });

      if (!product) {
        product = await prisma.product.create({
          data: {
            categoryId: category.id,
            name: prodData.name,
            description: prodData.description,
            featured: prodData.featured,
            active: true,
          },
        });
      }

      for (const v of prodData.variants) {
        await prisma.productVariant.upsert({
          where: { sku: v.sku },
          update: {
            name: v.name,
            attributes: v.attributes,
            price: v.price,
            stock: v.stock,
            active: true,
          },
          create: {
            productId: product.id,
            sku: v.sku,
            name: v.name,
            attributes: v.attributes,
            price: v.price,
            stock: v.stock,
            active: true,
          },
        });
      }
    }
  }

  console.log("Seed completado: usuarios demo y catálogo inicial cargados.");
}

main()
  .catch((err) => {
    console.error("Error en seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
