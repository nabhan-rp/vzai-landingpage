import type { Language } from './i18n';

export type PreviewMode = 'general' | 'desk' | 'developer';

export interface PreviewPromptPreset {
  id: string;
  mode: PreviewMode;
  label: { id: string; en: string };
  prompt: { id: string; en: string };
}

export const PREVIEW_PRESETS: PreviewPromptPreset[] = [
  {
    id: 'architecture',
    mode: 'general',
    label: {
      id: 'Pemisahan ai.vz.gay & chat.ai.vz.gay',
      en: 'Why split ai.vz.gay & chat.ai.vz.gay?',
    },
    prompt: {
      id: 'Mengapa antarmuka chat nantinya diletakkan di chat.ai.vz.gay bukan langsung di ai.vz.gay?',
      en: 'Why will the chat interface live on chat.ai.vz.gay instead of directly on ai.vz.gay?',
    },
  },
  {
    id: 'desk-summary',
    mode: 'desk',
    label: {
      id: 'Alur dokumen VZ Docs & Sheets',
      en: 'VZ Docs & Sheets workflow',
    },
    prompt: {
      id: 'Bagaimana rencana integrasi VZ AI dengan dokumen DOC/DOCX, CSV, dan XLS/XLSX di VZ Desk?',
      en: 'How will VZ AI integrate with DOC/DOCX, CSV, and XLS/XLSX workflows inside VZ Desk?',
    },
  },
  {
    id: 'api-endpoint',
    mode: 'developer',
    label: {
      id: 'Contoh endpoint platform.vz.gay',
      en: 'Example platform.vz.gay API call',
    },
    prompt: {
      id: 'Tunjukkan rancangan contoh pemanggilan API VZ AI melalui platform.vz.gay dengan SSO.',
      en: 'Show a draft example of calling the VZ AI API via platform.vz.gay with SSO.',
    },
  },
  {
    id: 'cloudflare-pages',
    mode: 'developer',
    label: {
      id: 'Hosting statis Cloudflare Pages',
      en: 'Static Cloudflare Pages hosting',
    },
    prompt: {
      id: 'Mengapa landing page ai.vz.gay dioptimalkan murni statis untuk .pages.dev tanpa Workers?',
      en: 'Why is the ai.vz.gay landing page optimized as pure static files for .pages.dev without Workers?',
    },
  },
];

export function getInitialMessages(lang: Language) {
  return [
    {
      id: 'welcome-assistant',
      role: 'assistant' as const,
      text:
        lang === 'id'
          ? 'Halo! Ini adalah kotak pratinjau interaktif untuk portal chat.ai.vz.gay yang sedang dikembangkan.\n\nSaat ini ai.vz.gay aktif sebagai landing page statis di Cloudflare Pages agar tidak terjadi error 404 atau 522. Pilih contoh prompt di samping atau ketik pertanyaan Anda di bawah untuk menguji pengalaman respons streaming.'
          : 'Hello! This is the interactive preview sandbox for the upcoming chat.ai.vz.gay portal.\n\nRight now, ai.vz.gay is live as a static landing page on Cloudflare Pages so visitors never hit 404 or 522 errors. Click a quick prompt on the left or type below to test the streaming response layout.',
    },
  ];
}

export function buildPreviewResponse(
  prompt: string,
  mode: PreviewMode,
  lang: Language,
): string {
  const q = prompt.toLowerCase();

  if (
    q.includes('chat.ai.vz.gay') ||
    q.includes('openai') ||
    q.includes('subdomain') ||
    q.includes('split') ||
    q.includes('pemisahan') ||
    q.includes('diletakkan')
  ) {
    return lang === 'id'
      ? `Pemisahan domain ini membagi peran secara bersih:\n\n1. **ai.vz.gay** berfungsi sebagai halaman pengantar, status pengembangan, dokumentasi produk, dan daftar tunggu (100% file statis di Cloudflare Pages).\n2. **chat.ai.vz.gay** disiapkan khusus untuk antarmuka percakapan interaktif, sesi Auth0 SSO (accounts.vz.gay), dan manajemen riwayat obrolan.\n\nPendekatan ini menjaga ai.vz.gay tetap ringan, cepat diakses, dan bebas galat 404/522 selama mesin chat masih dalam tahap pengembangan.`
      : `Splitting the domains keeps responsibilities clean:\n\n1. **ai.vz.gay** serves as the official landing gateway, development status board, and waitlist (100% static files on Cloudflare Pages).\n2. **chat.ai.vz.gay** is dedicated exclusively to the conversational UI, Auth0 SSO sessions (accounts.vz.gay), and thread history.\n\nThis ensures ai.vz.gay stays fast, indexable, and free of 404/522 errors while the chat backend is under active development.`;
  }

  if (
    q.includes('desk') ||
    q.includes('doc') ||
    q.includes('sheet') ||
    q.includes('csv') ||
    q.includes('xlsx') ||
    q.includes('pdf') ||
    mode === 'desk'
  ) {
    return lang === 'id'
      ? `Rencana integrasi **VZ AI × VZ Desk (desk.vz.gay)** berfokus pada format ringan dan standar kantor:\n\n- **VZ Docs & Diary**: Draf naskah berbasis Markdown (.md), ringkasan rapat, dan penyesuaian nada sebelum ekspor ke DOC/DOCX atau PDF.\n- **VZ Sheets & Ekonometrics**: Pembuatan rumus tabel, pembersihan data .csv, serta interpretasi tren sebelum ekspor XLS/XLSX.\n- **Privasi Offline**: Mendukung alur ekspor terenkripsi .enc melalui myvault.app.vz.gay.`
      : `The planned **VZ AI × VZ Desk (desk.vz.gay)** integration focuses on lightweight plain-text and office compatibility:\n\n- **VZ Docs & Diary**: Drafting in Markdown (.md), executive summaries, and tone refinement prior to DOC/DOCX or PDF export.\n- **VZ Sheets & Ekonometrics**: Formula generation, .csv data cleanup, and trend explanations before XLS/XLSX export.\n- **Offline Privacy**: Compatible with encrypted .enc archive exports via myvault.app.vz.gay.`;
  }

  if (
    q.includes('pages') ||
    q.includes('worker') ||
    q.includes('cloudflare') ||
    q.includes('statis') ||
    q.includes('static') ||
    q.includes('404') ||
    q.includes('522')
  ) {
    return lang === 'id'
      ? `Landing page **ai.vz.gay** dirancang murni untuk **Cloudflare Pages (.pages.dev)** tanpa folder \`/functions\` maupun Worker:\n\n- Seluruh aset HTML, CSS, dan JS dikompilasi menjadi berkas statis di \`dist/\`.\n- Menggunakan aturan statis \`_redirects\` dan \`_headers\` langsung dari Edge CDN.\n- Konsumsi kuota permintaan **Cloudflare Workers = 0**, sehingga aman untuk lalu lintas tinggi tanpa memakan jatah kuota Worker akun Anda.`
      : `The **ai.vz.gay** landing page is engineered strictly for **Cloudflare Pages (.pages.dev)** static hosting with zero \`/functions\` or Workers:\n\n- All HTML, CSS, and JS compile cleanly into static assets under \`dist/\`.\n- Routing and security headers are handled statically via \`_redirects\` and \`_headers\`.\n- **Cloudflare Workers request quota usage = 0**, keeping your Worker quota untouched while preventing 404 or 522 errors.`;
  }

  if (
    q.includes('api') ||
    q.includes('platform') ||
    q.includes('code') ||
    q.includes('sdk') ||
    q.includes('sso') ||
    mode === 'developer'
  ) {
    return lang === 'id'
      ? `Berikut rancangan konsep endpoint **VZ AI** melalui **platform.vz.gay** ketika fase developer dibuka:\n\n\`\`\`ts\nconst res = await fetch("https://platform.vz.gay/v1/ai/responses", {\n  method: "POST",\n  headers: {\n    "Authorization": "Bearer VZ_API_TOKEN",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({\n    workspace: "desk.vz.gay",\n    input: "Ringkas catatan rapat Q4 ke format Markdown"\n  })\n});\n\`\`\`\n\nAutentikasi pengguna akhir di **chat.ai.vz.gay** akan terhubung langsung dengan **accounts.vz.gay** (Auth0 SSO).`
      : `Here is the planned **VZ AI** endpoint structure via **platform.vz.gay** for the upcoming developer phase:\n\n\`\`\`ts\nconst res = await fetch("https://platform.vz.gay/v1/ai/responses", {\n  method: "POST",\n  headers: {\n    "Authorization": "Bearer VZ_API_TOKEN",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({\n    workspace: "desk.vz.gay",\n    input: "Summarize Q4 meeting notes in Markdown"\n  })\n});\n\`\`\`\n\nEnd-user sessions on **chat.ai.vz.gay** will authenticate seamlessly via **accounts.vz.gay** (Auth0 SSO).`;
  }

  return lang === 'id'
    ? `Terima kasih telah menguji kotak pratinjau **chat.ai.vz.gay** untuk prompt:\n"${prompt.trim()}"\n\nSaat ini portal percakapan penuh di **chat.ai.vz.gay** masih dalam pengembangan. Anda dapat:\n1. Memantau status arsitektur melalui tombol **Cek Status**.\n2. Mendaftarkan surel pada bagian **Daftar Tunggu** untuk notifikasi rilis awal.\n3. Mengakses layanan aktif ekosistem di **vz.gay** dan **desk.vz.gay**.`
    : `Thanks for testing the **chat.ai.vz.gay** preview sandbox with your prompt:\n"${prompt.trim()}"\n\nThe full conversational backend at **chat.ai.vz.gay** is currently in development. Meanwhile, you can:\n1. Inspect domain readiness via **Check Status**.\n2. Save your email in the **Waitlist** section for early-access updates.\n3. Launch active ecosystem tools at **vz.gay** and **desk.vz.gay**.`;
}
