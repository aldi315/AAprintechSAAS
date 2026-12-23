/**
 * Prisma Seed
 * - SUPER_ADMIN account
 * - Default templates (dengan full schema)
 * - Sample published wedding: andi-sinta
 * - Sample events, guest, RSVP
 *
 * Jalankan: npm run db:seed
 */
import { randomBytes } from 'node:crypto'
import { PrismaClient, Prisma } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { nikahflixSchema, NIKAHFLIX_SAMPLE_IMAGES } from '../src/presentation/invitation/schemas/default-templates/nikahflix'
import { kencanaJawiSchema, KENCANA_JAWI_SAMPLE_IMAGES } from '../src/presentation/invitation/schemas/default-templates/kencana-jawi'
import { spotiviwSchema, SPOTIVIW_SAMPLE_IMAGES } from '../src/presentation/invitation/schemas/default-templates/spotiviw'
import { PREMIUM_TEMPLATES, premiumSampleImages } from '../src/presentation/invitation/schemas/default-templates/premium'
import { LUXURY_TEMPLATES } from '../src/presentation/invitation/schemas/default-templates/luxury'
import { ADAT_TEMPLATES } from '../src/presentation/invitation/schemas/default-templates/adat'
import { FLORAL_TEMPLATES, isFloralTemplateName } from '../src/presentation/invitation/schemas/default-templates/floral'
import { MINIMALIST_TEMPLATES, isMinimalistTemplateName } from '../src/presentation/invitation/schemas/default-templates/minimalist'
import { FACELESS_TEMPLATES, isFacelessTemplateName } from '../src/presentation/invitation/schemas/default-templates/faceless'
import { STANDAR_TEMPLATES, isStandarTemplateName } from '../src/presentation/invitation/schemas/default-templates/standar'
import { WATERCOLOR_TEMPLATES, isWatercolorTemplateName } from '../src/presentation/invitation/schemas/default-templates/watercolor'
import { ENGAGEMENT_TEMPLATES, isEngagementTemplateName } from '../src/presentation/invitation/schemas/default-templates/engagement'
import { EVENT_TEMPLATES, EVENT_DEMO, EVENT_DEMO_NAME, isEventTemplateName } from '../src/presentation/invitation/schemas/default-templates/event'
import { ACARA_TEMPLATES, isAcaraTemplateName } from '../src/presentation/invitation/schemas/default-templates/acara'
import { autoMeta } from '../src/lib/wedding-meta'

// Load env file for database credentials when run directly
try {
  process.loadEnvFile()
} catch (e) {
  // Ignored if .env file is not present
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/invit_db?schema=public',
})
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

// ─── Full template schema (Elegant Rose) ─────────────────────────────────────

const elegantRoseThemeConfig = {
  version: 1,
  theme: {
    primaryColor: '#C8A882',
    secondaryColor: '#F5F0EA',
    accentColor: '#8B6F47',
    backgroundColor: '#FDFAF6',
    textColor: '#2D2D2D',
    fontHeading: 'playfair',
    fontScript: 'great-vibes',
    fontBody: 'lato',
  },
  sections: [
    { id: 'hero-1', type: 'hero', enabled: true, props: { showCountdown: true, overlayOpacity: 0.45 } },
    { id: 'couple-1', type: 'couple', enabled: true, props: { showParents: true, layout: 'side-by-side' } },
    { id: 'event-1', type: 'event', enabled: true, props: { showDresscode: true, showMapsButton: true } },
    { id: 'countdown-1', type: 'countdown', enabled: true, props: { targetEventIndex: 0 } },
    { id: 'gallery-1', type: 'gallery', enabled: true, props: { columns: 2, maxItems: 6 } },
    { id: 'rsvp-1', type: 'rsvp', enabled: true, props: { showGuestCount: true, showMessage: true, requireGuestCode: false } },
    { id: 'closing-1', type: 'closing', enabled: true, props: { message: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.', hashtag: 'AndiSinta2026' } },
  ],
}

/**
 * Password akun awal: dari environment, atau acak dan ditampilkan sekali di terminal.
 * Jangan tulis password di file ini — repo-nya publik.
 */
function initialPassword(envName: string, email: string): string {
  const fromEnv = process.env[envName]
  if (fromEnv) return fromEnv
  const generated = `Aa1-${randomBytes(12).toString('base64url')}`
  console.log(`🔑 Password awal ${email}: ${generated} (tampil sekali ini saja, segera ganti)`)
  return generated
}

async function main() {
  console.log('🌱 Seeding database...')

  // ─── SUPER_ADMIN ─────────────────────────────────────────────────────────────
  const superAdminEmail = 'superadmin@aaprintech.com'
  const existing = await prisma.user.findFirst({ where: { email: superAdminEmail } })

  if (!existing) {
    const hashedPassword = await bcrypt.hash(initialPassword('SEED_ADMIN_PASSWORD', superAdminEmail), 12)
    const admin = await prisma.user.create({
      data: { name: 'Super Admin', email: superAdminEmail, password: hashedPassword, role: 'SUPER_ADMIN' },
    })
    console.log(`✅ SUPER_ADMIN created: ${admin.email}`)
  } else {
    console.log(`⏩ SUPER_ADMIN already exists: ${superAdminEmail}`)
  }

  // ─── Template Categories ─────────────────────────────────────────────────────────────
  const categories = [
    { name: 'Elegant', slug: 'elegant' },
    { name: 'Modern', slug: 'modern' },
    { name: 'Floral', slug: 'floral' },
    { name: 'Tradisional', slug: 'tradisional' },
    { name: 'Premium', slug: 'premium' },
    { name: 'Luxury', slug: 'luxury' },
    { name: 'Tema Adat', slug: 'tema-adat' },
    { name: 'Minimalist', slug: 'minimalist' },
    { name: 'Tanpa Foto', slug: 'tanpa-foto' },
    { name: 'Watercolor', slug: 'watercolor' },
    { name: 'Engagement', slug: 'engagement' },
    { name: 'Anniversary', slug: 'anniversary' },
    { name: 'Birthday', slug: 'birthday' },
    { name: 'Khitanan', slug: 'khitanan' },
    { name: 'Aqiqah', slug: 'aqiqah' },
    { name: 'Bridal Shower', slug: 'bridal-shower' },
    { name: 'Standar', slug: 'standar' },
    { name: 'Acara Umum', slug: 'acara-umum' },
  ]

  let categoryMap: Record<string, string> = {}
  for (const cat of categories) {
    const exists = await prisma.templateCategory.findUnique({ where: { slug: cat.slug } })
    if (!exists) {
      const c = await prisma.templateCategory.create({ data: cat })
      categoryMap[cat.name] = c.id
    } else {
      categoryMap[cat.name] = exists.id
    }
  }

  // ─── Templates ───────────────────────────────────────────────────────────────
  const templates = [
    { name: 'Elegant Rose', categoryId: categoryMap['Elegant'], price: 0, themeConfig: elegantRoseThemeConfig },
    { name: 'Floral Garden', categoryId: categoryMap['Floral'], price: 50000, themeConfig: { version: 1, theme: { primaryColor: '#7B9E87', secondaryColor: '#FDF6EC', accentColor: '#D4A853', backgroundColor: '#FAFAF7', textColor: '#2D2D2D', fontHeading: 'cormorant', fontScript: 'great-vibes', fontBody: 'lato' }, sections: elegantRoseThemeConfig.sections } },
    { name: 'Nikahflix', categoryId: categoryMap['Modern'], price: 50000, themeConfig: nikahflixSchema },
    { name: 'Kencana Jawi', categoryId: categoryMap['Tradisional'], price: 50000, themeConfig: kencanaJawiSchema },
    { name: 'Spotiviw', categoryId: categoryMap['Modern'], price: 50000, themeConfig: spotiviwSchema },
    ...PREMIUM_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Premium'], price: 70000, themeConfig: t.schema, previewImage: t.previewImage })),
    ...LUXURY_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Luxury'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...ADAT_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Tema Adat'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...FLORAL_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Floral'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...MINIMALIST_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Minimalist'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...FACELESS_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Tanpa Foto'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...STANDAR_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap['Standar'], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...WATERCOLOR_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap[t.category], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...ENGAGEMENT_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap[t.category], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...ACARA_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap[t.category], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
    ...EVENT_TEMPLATES.map((t) => ({ name: t.name, categoryId: categoryMap[t.category], price: t.price, themeConfig: t.schema, previewImage: t.previewImage })),
  ]
  // Template keluarga Premium/Luxury/Adat/Floral/Minimalist/Faceless/Watercolor/Engagement: schema & kategori selalu diselaraskan
  const isPresetFamily = (name: string) =>
    name.startsWith('Premium ') || name.startsWith('Luxury ') || name === 'TOP #1' || name.startsWith('Adat ') || isFloralTemplateName(name) || isMinimalistTemplateName(name) || isFacelessTemplateName(name) || isWatercolorTemplateName(name) || isEngagementTemplateName(name) || isEventTemplateName(name) || isAcaraTemplateName(name) || isStandarTemplateName(name)

  let elegantRoseTemplate: { id: string } | null = null
  let nikahflixTemplate: { id: string } | null = null
  let kencanaJawiTemplate: { id: string } | null = null
  let spotiviwTemplate: { id: string } | null = null
  const premiumTemplateIds: Record<string, string> = {}
  for (const template of templates) {
    const exists = await prisma.template.findFirst({ where: { name: template.name } })
    if (!exists) {
      const t = await prisma.template.create({
        // Harga reseller awal = harga publik; tanpa ini nilainya 0 dan reseller bisa menerbitkan gratis
        data: { ...template, resellerPrice: template.price } as unknown as Prisma.TemplateUncheckedCreateInput,
      })
      console.log(`✅ Template created: ${template.name}`)
      if (template.name === 'Elegant Rose') elegantRoseTemplate = t
      if (template.name === 'Nikahflix') nikahflixTemplate = t
      if (template.name === 'Kencana Jawi') kencanaJawiTemplate = t
      if (template.name === 'Spotiviw') spotiviwTemplate = t
      if (isPresetFamily(template.name)) premiumTemplateIds[template.name] = t.id
    } else {
      console.log(`⏩ Template exists: ${template.name}`)
      if (template.name === 'Elegant Rose') {
        elegantRoseTemplate = exists
        // Update themeConfig ke full schema
        await prisma.template.update({ where: { id: exists.id }, data: { themeConfig: elegantRoseThemeConfig } })
      }
      if (template.name === 'Nikahflix') {
        nikahflixTemplate = exists
        await prisma.template.update({ where: { id: exists.id }, data: { themeConfig: nikahflixSchema as any } })
      }
      if (template.name === 'Kencana Jawi') {
        kencanaJawiTemplate = exists
        await prisma.template.update({ where: { id: exists.id }, data: { themeConfig: kencanaJawiSchema as unknown as Prisma.InputJsonValue } })
      }
      if (template.name === 'Spotiviw') {
        spotiviwTemplate = exists
        await prisma.template.update({ where: { id: exists.id }, data: { themeConfig: spotiviwSchema as unknown as Prisma.InputJsonValue } })
      }
      if (isPresetFamily(template.name)) {
        premiumTemplateIds[template.name] = exists.id
        // Selaraskan schema & kategori. Harga tidak disentuh: diatur admin di /admin/templates
        await prisma.template.update({
          where: { id: exists.id },
          data: {
            themeConfig: template.themeConfig as unknown as Prisma.InputJsonValue,
            categoryId: template.categoryId,
            // Isi gambar pratinjau hanya bila kosong, agar gambar yang diunggah admin tidak tertimpa
            ...(!exists.previewImage && 'previewImage' in template ? { previewImage: template.previewImage } : {}),
          },
        })
      }
    }
  }

  // ─── Demo Reseller & User (untuk sample wedding) ────────────────────────────
  const demoEmail = 'demo@aaprintech.com'
  let demoUser = await prisma.user.findFirst({ where: { email: demoEmail } })
  if (!demoUser) {
    const hashedPw = await bcrypt.hash(initialPassword('SEED_DEMO_PASSWORD', demoEmail), 12)
    demoUser = await prisma.user.create({
      data: { name: 'Demo Reseller', email: demoEmail, password: hashedPw, role: 'RESELLER' },
    })
    console.log(`✅ Demo user created: ${demoEmail}`)
  }

  let demoReseller = await (prisma as any).reseller.findFirst({ where: { slug: 'demo-aaprintech' } })
  if (!demoReseller) {
    demoReseller = await (prisma as any).reseller.create({
      data: {
        businessName: 'AAP Wedding',
        slug: 'demo-aaprintech',
        ownerId: demoUser.id,
        subscriptionStatus: 'ACTIVE',
        settings: { brandColor: '#C8A882', logo: null },
      },
    })
    console.log(`✅ Demo reseller created: demo-aaprintech`)
  }

  // ─── Sample Published Wedding: andi-sinta ────────────────────────────────
  const weddingSlug = 'andi-sinta'
  const existingWedding = await prisma.wedding.findFirst({ where: { slug: weddingSlug } })

  if (!existingWedding && elegantRoseTemplate) {
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug: weddingSlug,
        brideName: 'Sinta Maharani',
        groomName: 'Andi Pratama',
        timezone: 'Asia/Jakarta',
        templateId: elegantRoseTemplate.id,
        status: 'PUBLISHED',
        metaTitle: 'Undangan Pernikahan Andi & Sinta',
        metaDescription: 'Dengan penuh kebahagiaan, kami mengundang Anda hadir di pernikahan kami.',
        gallery: [
          { url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800', caption: 'Prewedding' },
          { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800', caption: 'Moment bersama' },
        ],
      },
    })

    // Events
    await prisma.weddingEvent.createMany({
      data: [
        {
          weddingId: wedding.id,
          name: 'Akad Nikah',
          startTime: new Date('2026-09-12T08:00:00+07:00'),
          endTime: new Date('2026-09-12T10:00:00+07:00'),
          location: 'Masjid Agung Al-Azhar, Jakarta Selatan',
          mapsUrl: 'https://maps.google.com/?q=Masjid+Agung+Al-Azhar',
          dresscode: 'Putih & Krem',
        },
        {
          weddingId: wedding.id,
          name: 'Resepsi Pernikahan',
          startTime: new Date('2026-09-12T11:00:00+07:00'),
          endTime: new Date('2026-09-12T15:00:00+07:00'),
          location: 'Gedung Balai Kartini, Jl. Jend. Gatot Subroto, Jakarta',
          mapsUrl: 'https://maps.google.com/?q=Balai+Kartini+Jakarta',
          dresscode: 'Batik Nasional',
        },
      ],
    })

    // Sample Guest
    const guest = await prisma.invitationGuest.create({
      data: {
        weddingId: wedding.id,
        guestName: 'Budi Santoso',
        guestCode: 'BUDI-001',
        phone: '08123456789',
        attendanceStatus: 'ATTENDING',
      },
    })

    // Sample RSVP
    await prisma.rSVP.create({
      data: {
        weddingId: wedding.id,
        guestId: guest.id,
        attendance: 'ATTENDING',
        totalGuest: 2,
        message: 'Selamat ya! Semoga menjadi keluarga yang sakinah mawaddah warahmah 🤲',
      },
    })

    console.log(`✅ Sample wedding created: /${weddingSlug}`)
    console.log(`   🌍 Buka: http://localhost:3000/${weddingSlug}`)
    console.log(`   👤 Dengan nama tamu: http://localhost:3000/${weddingSlug}?to=Budi`)
  } else {
    console.log(`⏩ Sample wedding exists: /${weddingSlug}`)
  }

  // ─── Demo Wedding: Nikahflix ─────────────────────────────────────────────
  const nikahflixSlug = 'adit-aulia-nikahflix'
  const existingNikahflix = await prisma.wedding.findFirst({ where: { slug: nikahflixSlug } })

  if (!existingNikahflix && nikahflixTemplate) {
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug: nikahflixSlug,
        brideName: 'Aulia Rahma',
        groomName: 'Aditya Lesmana',
        timezone: 'Asia/Jakarta',
        templateId: nikahflixTemplate.id,
        status: 'PUBLISHED',
        coverImage: NIKAHFLIX_SAMPLE_IMAGES.banner,
        metaTitle: 'Adit & Aulia: Menuju Hari H',
        metaDescription: 'Coming soon — saksikan hari bahagia Adit & Aulia.',
        gallery: [
          { url: 'https://images.unsplash.com/photo-1529636798458-92182e662485?w=800', caption: 'Prewedding' },
          { url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800' },
          { url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800' },
          { url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800' },
          { url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800' },
          { url: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800' },
        ],
      },
    })

    await prisma.weddingEvent.createMany({
      data: [
        {
          weddingId: wedding.id,
          name: 'Akad Nikah',
          startTime: new Date('2027-02-05T08:00:00+07:00'),
          endTime: new Date('2027-02-05T10:00:00+07:00'),
          location: 'Jl. Jend. Sudirman No.1, Karet Semanggi, Setiabudi, Jakarta Selatan',
          mapsUrl: 'https://maps.google.com/?q=Jl.+Jend.+Sudirman+No.1+Jakarta',
        },
        {
          weddingId: wedding.id,
          name: 'Resepsi',
          startTime: new Date('2027-02-05T11:00:00+07:00'),
          endTime: new Date('2027-02-05T14:00:00+07:00'),
          location: 'Jl. Jend. Sudirman No.1, Karet Semanggi, Setiabudi, Jakarta Selatan',
          mapsUrl: 'https://maps.google.com/?q=Jl.+Jend.+Sudirman+No.1+Jakarta',
          dresscode: 'Black & Red',
        },
      ],
    })

    console.log(`✅ Nikahflix demo wedding created: /${nikahflixSlug}`)
  } else {
    console.log(`⏩ Nikahflix demo wedding exists (or template missing): /${nikahflixSlug}`)
  }

  // ─── Demo Wedding: Kencana Jawi ──────────────────────────────────────────
  const kencanaSlug = 'raka-sekar-kencana'
  const existingKencana = await prisma.wedding.findFirst({ where: { slug: kencanaSlug } })

  if (!existingKencana && kencanaJawiTemplate) {
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug: kencanaSlug,
        brideName: 'Sekar Ayu Larasati',
        groomName: 'Raka Pradipta',
        timezone: 'Asia/Jakarta',
        templateId: kencanaJawiTemplate.id,
        status: 'PUBLISHED',
        coverImage: KENCANA_JAWI_SAMPLE_IMAGES.hero,
        metaTitle: 'Pawiwahan Raka & Sekar',
        metaDescription: 'Dengan penuh syukur, kami mengundang Anda hadir di hari bahagia Raka & Sekar.',
        gallery: [
          { url: KENCANA_JAWI_SAMPLE_IMAGES.hero },
          ...KENCANA_JAWI_SAMPLE_IMAGES.story.map((url) => ({ url })),
          { url: KENCANA_JAWI_SAMPLE_IMAGES.closing },
          { url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800' },
        ],
      },
    })

    await prisma.weddingEvent.createMany({
      data: [
        {
          weddingId: wedding.id,
          name: 'Akad Nikah',
          startTime: new Date('2027-06-12T08:00:00+07:00'),
          endTime: new Date('2027-06-12T10:00:00+07:00'),
          location: 'Masjid Gedhe Kauman, Yogyakarta',
          mapsUrl: 'https://maps.google.com/?q=Masjid+Gedhe+Kauman+Yogyakarta',
        },
        {
          weddingId: wedding.id,
          name: 'Resepsi',
          startTime: new Date('2027-06-12T11:00:00+07:00'),
          endTime: new Date('2027-06-12T14:00:00+07:00'),
          location: 'Pendopo Agung, Jl. Malioboro, Yogyakarta',
          mapsUrl: 'https://maps.google.com/?q=Malioboro+Yogyakarta',
          dresscode: 'Batik / Kebaya',
        },
      ],
    })

    console.log(`✅ Kencana Jawi demo wedding created: /${kencanaSlug}`)
  } else {
    console.log(`⏩ Kencana Jawi demo wedding exists (or template missing): /${kencanaSlug}`)
  }

  // ─── Demo Wedding: Spotiviw ──────────────────────────────────────────────
  const spotiviwSlug = 'aulia-adit-spotiviw'
  const existingSpotiviw = await prisma.wedding.findFirst({ where: { slug: spotiviwSlug } })

  if (!existingSpotiviw && spotiviwTemplate) {
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug: spotiviwSlug,
        brideName: 'Natasya Aulia',
        groomName: 'Aditia Lesmana',
        timezone: 'Asia/Jakarta',
        templateId: spotiviwTemplate.id,
        status: 'PUBLISHED',
        coverImage: SPOTIVIW_SAMPLE_IMAGES.cover,
        metaTitle: 'The Wedding of Aulia & Adit',
        metaDescription: 'Stream our love story — undangan pernikahan Aulia & Adit.',
        gallery: SPOTIVIW_SAMPLE_IMAGES.gallery.map((url) => ({ url })),
      },
    })

    await prisma.weddingEvent.createMany({
      data: [
        {
          weddingId: wedding.id,
          name: 'Akad Nikah',
          startTime: new Date('2027-04-11T08:00:00+07:00'),
          endTime: new Date('2027-04-11T09:30:00+07:00'),
          location: 'Kediaman Mempelai Wanita, Jl. Melati No. 12, Bogor',
          mapsUrl: 'https://maps.google.com/?q=Bogor',
        },
        {
          weddingId: wedding.id,
          name: 'Resepsi',
          startTime: new Date('2027-04-11T10:00:00+07:00'),
          endTime: new Date('2027-04-11T14:00:00+07:00'),
          location: 'Kediaman Mempelai Wanita, Jl. Melati No. 12, Bogor',
          mapsUrl: 'https://maps.google.com/?q=Bogor',
          dresscode: 'Sage & Cream',
        },
      ],
    })

    console.log(`✅ Spotiviw demo wedding created: /${spotiviwSlug}`)
  } else {
    console.log(`⏩ Spotiviw demo wedding exists (or template missing): /${spotiviwSlug}`)
  }

  // ─── Demo Wedding: Premium, Luxury, TOP #1, Adat, Floral, Minimalist, Faceless, Watercolor & Engagement
  for (const t of [...PREMIUM_TEMPLATES, ...LUXURY_TEMPLATES, ...ADAT_TEMPLATES, ...FLORAL_TEMPLATES, ...MINIMALIST_TEMPLATES, ...FACELESS_TEMPLATES, ...WATERCOLOR_TEMPLATES, ...ENGAGEMENT_TEMPLATES, ...STANDAR_TEMPLATES]) {
    const slug = t.presetId.startsWith('adat-')
      ? `andy-zhea-${t.presetId}`
      : `andy-zhea-${t.presetId.replace('-', '').replace('top01', 'top1')}`
    const templateId = premiumTemplateIds[t.name]
    const exists = await prisma.wedding.findFirst({ where: { slug } })
    if (exists || !templateId) {
      console.log(`⏩ ${t.name} demo wedding exists (or template missing): /invitation/${slug}`)
      continue
    }
    const img = premiumSampleImages(t.index)
    // Acara pasangan selain pernikahan (lamaran / ulang tahun pernikahan) memakai judul & acara sendiri
    const kind = t.presetId.startsWith('engagement-')
      ? { title: 'The Engagement of', desc: 'Undangan lamaran', events: [{ name: 'Acara Lamaran', at: '2027-12-12T10:00:00+08:00' }] }
      : t.presetId.startsWith('anniversary-')
        ? { title: 'Wedding Anniversary', desc: 'Undangan ulang tahun pernikahan', events: [{ name: 'Anniversary Celebration', at: '2027-12-26T18:30:00+08:00' }] }
        : { title: 'The Wedding of', desc: 'Undangan pernikahan', events: [{ name: 'Akad Nikah', at: '2027-12-10T08:00:00+08:00' }, { name: 'Acara Resepsi', at: '2027-12-12T10:00:00+08:00' }] }
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug,
        brideName: 'Fauziah Ratnasari',
        groomName: 'Andy Hermawan',
        timezone: 'Asia/Makassar',
        templateId,
        status: 'PUBLISHED',
        coverImage: img.cover,
        metaTitle: `${kind.title} Andy & Fauziah`,
        metaDescription: `${kind.desc} Andy & Fauziah — tema ${t.name}.`,
        gallery: img.gallery.map((url) => ({ url })),
      },
    })
    await prisma.weddingEvent.createMany({
      data: kind.events.map((e) => e.name === 'Akad Nikah'
        ? {
            weddingId: wedding.id,
            name: e.name,
            startTime: new Date(e.at),
            location: 'Masjid Raya Sabilal Muhtadin, Jl. Jend. Sudirman No. 1, Banjarmasin',
            mapsUrl: 'https://maps.google.com/?q=Masjid+Raya+Sabilal+Muhtadin',
          }
        : {
            weddingId: wedding.id,
            name: e.name,
            startTime: new Date(e.at),
            location: 'Gedung Aula Kayuh Baimbai, Jl. Lambung Mangkurat, Banjarmasin',
            mapsUrl: 'https://maps.google.com/?q=Banjarmasin',
          }),
    })
    console.log(`✅ ${t.name} demo wedding created: /invitation/${slug}`)
  }

  // ─── Demo: acara satu orang (Birthday, Khitanan, Aqiqah, Bridal Shower)
  for (const t of EVENT_TEMPLATES) {
    const demo = EVENT_DEMO[t.family]
    const name = EVENT_DEMO_NAME[t.presetId] ?? demo.name
    const slug = `${name.split(' ')[0].toLowerCase()}-${t.presetId.replace(/-/g, '')}`
    const templateId = premiumTemplateIds[t.name]
    const exists = await prisma.wedding.findFirst({ where: { slug } })
    if (exists || !templateId) {
      console.log(`⏩ ${t.name} demo exists (or template missing): /invitation/${slug}`)
      continue
    }
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug,
        groomName: name,
        brideName: '',
        timezone: 'Asia/Makassar',
        templateId,
        status: 'PUBLISHED',
        coverImage: demo.gallery[0],
        ...autoMeta(name, '', t.name),
        gallery: demo.gallery.map((url) => ({ url })),
      },
    })
    await prisma.weddingEvent.create({
      data: {
        weddingId: wedding.id,
        name: demo.event,
        startTime: new Date(demo.at),
        location: 'Rumah Bpk. Dio Achmad, Jl. Lambung Mangkurat No. 21, Banjarmasin',
        mapsUrl: 'https://maps.google.com/?q=Banjarmasin',
      },
    })
    console.log(`✅ ${t.name} demo created: /invitation/${slug}`)
  }

  // ─── Demo: acara umum (seminar, rapat, wisuda, …)
  for (const t of ACARA_TEMPLATES) {
    const slug = `demo-${t.presetId}`
    const templateId = premiumTemplateIds[t.name]
    const exists = await prisma.wedding.findFirst({ where: { slug } })
    if (exists || !templateId) {
      console.log(`⏩ ${t.name} demo exists (or template missing): /invitation/${slug}`)
      continue
    }
    const wedding = await prisma.wedding.create({
      data: {
        resellerId: demoReseller.id,
        slug,
        groomName: t.demo.name,
        brideName: '',
        timezone: 'Asia/Makassar',
        templateId,
        status: 'PUBLISHED',
        coverImage: t.demo.gallery[0] ?? t.previewImage,
        ...autoMeta(t.demo.name, '', t.name),
        gallery: t.demo.gallery.map((url) => ({ url })),
      },
    })
    await prisma.weddingEvent.createMany({
      data: t.demo.events.map((e) => ({
        weddingId: wedding.id,
        name: e.name,
        startTime: new Date(e.at),
        location: e.location,
        mapsUrl: 'https://maps.google.com/?q=Banjarmasin',
      })),
    })
    console.log(`✅ ${t.name} demo created: /invitation/${slug}`)
  }

  console.log('✅ Seeding complete.')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
