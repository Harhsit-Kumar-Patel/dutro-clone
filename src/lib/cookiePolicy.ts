import type { CookieRow } from '../mock/consent';

type Cat = CookieRow['category'];
export interface PolicyStrings {
  title: string;
  intro: string;
  what: string;
  whatBody: string;
  cats: Record<Cat, [string, string]>;
  cols: [string, string, string, string];
  manage: string;
  manageBody: string;
  updated: string;
}

/** The generated cookie policy's fixed text, per language. Cookie names and providers stay as they are. */
export const POLICY_TEXT: Record<string, PolicyStrings> = {
  en: {
    title: 'Cookie Policy',
    intro: '{site} uses cookies and similar technologies. This policy explains what they are, which ones we use and how you can control them.',
    what: 'What are cookies?',
    whatBody: 'Cookies are small text files stored on your device when you visit a website. They help the site work and remember your choices.',
    cats: {
      'Strictly necessary': ['Strictly necessary', 'Needed for the site to work. They cannot be switched off.'],
      Functional: ['Functional', 'Remember your preferences, such as language.'],
      Analytics: ['Analytics', 'Help us understand how visitors use the site.'],
      Marketing: ['Marketing', 'Used to show relevant advertising.'],
    },
    cols: ['Cookie', 'Provider', 'Purpose', 'Duration'],
    manage: 'Managing your choices',
    manageBody: 'You can change or withdraw your consent at any time from the cookie settings link at the bottom of every page.',
    updated: 'Last updated',
  },
  de: {
    title: 'Cookie-Richtlinie',
    intro: '{site} verwendet Cookies und ähnliche Technologien. Diese Richtlinie erklärt, was sie sind, welche wir verwenden und wie Sie sie steuern können.',
    what: 'Was sind Cookies?',
    whatBody: 'Cookies sind kleine Textdateien, die beim Besuch einer Website auf Ihrem Gerät gespeichert werden. Sie sorgen dafür, dass die Website funktioniert, und speichern Ihre Einstellungen.',
    cats: {
      'Strictly necessary': ['Unbedingt erforderlich', 'Für den Betrieb der Website nötig. Sie können nicht deaktiviert werden.'],
      Functional: ['Funktional', 'Speichern Ihre Einstellungen, zum Beispiel die Sprache.'],
      Analytics: ['Analyse', 'Helfen uns zu verstehen, wie Besucher die Website nutzen.'],
      Marketing: ['Marketing', 'Werden verwendet, um relevante Werbung anzuzeigen.'],
    },
    cols: ['Cookie', 'Anbieter', 'Zweck', 'Dauer'],
    manage: 'Ihre Auswahl verwalten',
    manageBody: 'Sie können Ihre Einwilligung jederzeit über den Link zu den Cookie-Einstellungen unten auf jeder Seite ändern oder widerrufen.',
    updated: 'Zuletzt aktualisiert',
  },
  es: {
    title: 'Política de cookies',
    intro: '{site} utiliza cookies y tecnologías similares. Esta política explica qué son, cuáles usamos y cómo puede controlarlas.',
    what: '¿Qué son las cookies?',
    whatBody: 'Las cookies son pequeños archivos de texto que se guardan en su dispositivo al visitar un sitio web. Ayudan a que el sitio funcione y recuerdan sus preferencias.',
    cats: {
      'Strictly necessary': ['Estrictamente necesarias', 'Necesarias para que el sitio funcione. No se pueden desactivar.'],
      Functional: ['Funcionales', 'Recuerdan sus preferencias, como el idioma.'],
      Analytics: ['Analíticas', 'Nos ayudan a entender cómo se usa el sitio.'],
      Marketing: ['Marketing', 'Se usan para mostrar publicidad relevante.'],
    },
    cols: ['Cookie', 'Proveedor', 'Finalidad', 'Duración'],
    manage: 'Gestionar sus preferencias',
    manageBody: 'Puede cambiar o retirar su consentimiento en cualquier momento desde el enlace de configuración de cookies al pie de cada página.',
    updated: 'Última actualización',
  },
  fr: {
    title: 'Politique relative aux cookies',
    intro: '{site} utilise des cookies et des technologies similaires. Cette politique explique ce qu’ils sont, lesquels nous utilisons et comment les contrôler.',
    what: 'Qu’est-ce qu’un cookie ?',
    whatBody: 'Les cookies sont de petits fichiers texte enregistrés sur votre appareil lorsque vous visitez un site. Ils permettent au site de fonctionner et mémorisent vos choix.',
    cats: {
      'Strictly necessary': ['Strictement nécessaires', 'Indispensables au fonctionnement du site. Ils ne peuvent pas être désactivés.'],
      Functional: ['Fonctionnels', 'Mémorisent vos préférences, comme la langue.'],
      Analytics: ['Mesure d’audience', 'Nous aident à comprendre l’utilisation du site.'],
      Marketing: ['Marketing', 'Servent à afficher des publicités pertinentes.'],
    },
    cols: ['Cookie', 'Fournisseur', 'Finalité', 'Durée'],
    manage: 'Gérer vos choix',
    manageBody: 'Vous pouvez modifier ou retirer votre consentement à tout moment via le lien des paramètres de cookies en bas de chaque page.',
    updated: 'Dernière mise à jour',
  },
  it: {
    title: 'Informativa sui cookie',
    intro: '{site} utilizza cookie e tecnologie simili. Questa informativa spiega cosa sono, quali usiamo e come puoi gestirli.',
    what: 'Cosa sono i cookie?',
    whatBody: 'I cookie sono piccoli file di testo salvati sul tuo dispositivo quando visiti un sito. Aiutano il sito a funzionare e ricordano le tue scelte.',
    cats: {
      'Strictly necessary': ['Strettamente necessari', 'Indispensabili per il funzionamento del sito. Non possono essere disattivati.'],
      Functional: ['Funzionali', 'Ricordano le tue preferenze, come la lingua.'],
      Analytics: ['Analitici', 'Ci aiutano a capire come viene usato il sito.'],
      Marketing: ['Marketing', 'Usati per mostrare pubblicità pertinente.'],
    },
    cols: ['Cookie', 'Fornitore', 'Finalità', 'Durata'],
    manage: 'Gestire le tue scelte',
    manageBody: 'Puoi modificare o revocare il consenso in qualsiasi momento dal link alle impostazioni dei cookie in fondo a ogni pagina.',
    updated: 'Ultimo aggiornamento',
  },
  nl: {
    title: 'Cookiebeleid',
    intro: '{site} gebruikt cookies en vergelijkbare technieken. Dit beleid legt uit wat ze zijn, welke we gebruiken en hoe u ze kunt beheren.',
    what: 'Wat zijn cookies?',
    whatBody: 'Cookies zijn kleine tekstbestanden die op uw apparaat worden opgeslagen wanneer u een website bezoekt. Ze zorgen dat de site werkt en onthouden uw keuzes.',
    cats: {
      'Strictly necessary': ['Strikt noodzakelijk', 'Nodig om de site te laten werken. Ze kunnen niet worden uitgeschakeld.'],
      Functional: ['Functioneel', 'Onthouden uw voorkeuren, zoals de taal.'],
      Analytics: ['Analytisch', 'Helpen ons te begrijpen hoe bezoekers de site gebruiken.'],
      Marketing: ['Marketing', 'Worden gebruikt om relevante advertenties te tonen.'],
    },
    cols: ['Cookie', 'Aanbieder', 'Doel', 'Bewaartermijn'],
    manage: 'Uw keuzes beheren',
    manageBody: 'U kunt uw toestemming op elk moment wijzigen of intrekken via de link naar de cookie-instellingen onderaan elke pagina.',
    updated: 'Laatst bijgewerkt',
  },
  pt: {
    title: 'Política de cookies',
    intro: '{site} utiliza cookies e tecnologias semelhantes. Esta política explica o que são, quais usamos e como pode controlá-los.',
    what: 'O que são cookies?',
    whatBody: 'Cookies são pequenos ficheiros de texto guardados no seu dispositivo quando visita um site. Ajudam o site a funcionar e lembram as suas escolhas.',
    cats: {
      'Strictly necessary': ['Estritamente necessários', 'Necessários para o site funcionar. Não podem ser desativados.'],
      Functional: ['Funcionais', 'Lembram as suas preferências, como o idioma.'],
      Analytics: ['Analíticos', 'Ajudam-nos a perceber como o site é utilizado.'],
      Marketing: ['Marketing', 'Usados para mostrar publicidade relevante.'],
    },
    cols: ['Cookie', 'Fornecedor', 'Finalidade', 'Duração'],
    manage: 'Gerir as suas escolhas',
    manageBody: 'Pode alterar ou retirar o seu consentimento a qualquer momento através da ligação de definições de cookies no fundo de cada página.',
    updated: 'Última atualização',
  },
  hi: {
    title: 'कुकी नीति',
    intro: '{site} कुकीज़ और इसी तरह की तकनीकों का उपयोग करता है। यह नीति बताती है कि वे क्या हैं, हम किनका उपयोग करते हैं और आप उन्हें कैसे नियंत्रित कर सकते हैं।',
    what: 'कुकीज़ क्या हैं?',
    whatBody: 'कुकीज़ छोटी टेक्स्ट फ़ाइलें हैं जो वेबसाइट पर जाने पर आपके डिवाइस में सहेजी जाती हैं। ये साइट को चलाने और आपकी पसंद याद रखने में मदद करती हैं।',
    cats: {
      'Strictly necessary': ['अत्यंत आवश्यक', 'साइट के काम करने के लिए ज़रूरी। इन्हें बंद नहीं किया जा सकता।'],
      Functional: ['कार्यात्मक', 'आपकी प्राथमिकताएँ, जैसे भाषा, याद रखती हैं।'],
      Analytics: ['विश्लेषण', 'हमें समझने में मदद करती हैं कि आगंतुक साइट का उपयोग कैसे करते हैं।'],
      Marketing: ['मार्केटिंग', 'प्रासंगिक विज्ञापन दिखाने के लिए उपयोग की जाती हैं।'],
    },
    cols: ['कुकी', 'प्रदाता', 'उद्देश्य', 'अवधि'],
    manage: 'अपनी पसंद प्रबंधित करें',
    manageBody: 'आप हर पेज के नीचे दिए कुकी सेटिंग्स लिंक से किसी भी समय अपनी सहमति बदल या वापस ले सकते हैं।',
    updated: 'अंतिम अपडेट',
  },
  ar: {
    title: 'سياسة ملفات تعريف الارتباط',
    intro: 'يستخدم {site} ملفات تعريف الارتباط وتقنيات مماثلة. توضح هذه السياسة ماهيتها وما نستخدمه منها وكيف يمكنك التحكم فيها.',
    what: 'ما هي ملفات تعريف الارتباط؟',
    whatBody: 'ملفات تعريف الارتباط ملفات نصية صغيرة تُحفظ على جهازك عند زيارة موقع ويب. تساعد الموقع على العمل وتتذكر اختياراتك.',
    cats: {
      'Strictly necessary': ['ضرورية للغاية', 'لازمة لعمل الموقع ولا يمكن إيقافها.'],
      Functional: ['وظيفية', 'تتذكر تفضيلاتك مثل اللغة.'],
      Analytics: ['تحليلية', 'تساعدنا على فهم كيفية استخدام الزوار للموقع.'],
      Marketing: ['تسويقية', 'تُستخدم لعرض إعلانات ملائمة.'],
    },
    cols: ['ملف الارتباط', 'المزوّد', 'الغرض', 'المدة'],
    manage: 'إدارة اختياراتك',
    manageBody: 'يمكنك تغيير موافقتك أو سحبها في أي وقت من رابط إعدادات ملفات تعريف الارتباط أسفل كل صفحة.',
    updated: 'آخر تحديث',
  },
  ja: {
    title: 'クッキーポリシー',
    intro: '{site} はクッキーおよび類似の技術を使用しています。本ポリシーでは、その内容、使用するクッキー、および管理方法について説明します。',
    what: 'クッキーとは',
    whatBody: 'クッキーとは、ウェブサイトにアクセスした際に端末に保存される小さなテキストファイルです。サイトの動作を支え、お客様の選択を記憶します。',
    cats: {
      'Strictly necessary': ['必須', 'サイトの動作に必要なため、無効にできません。'],
      Functional: ['機能', '言語などの設定を記憶します。'],
      Analytics: ['分析', '訪問者によるサイトの利用状況を把握するために使用します。'],
      Marketing: ['マーケティング', '関連性の高い広告を表示するために使用します。'],
    },
    cols: ['クッキー', '提供元', '目的', '保存期間'],
    manage: '設定の管理',
    manageBody: '各ページ下部のクッキー設定リンクから、いつでも同意を変更または撤回できます。',
    updated: '最終更新日',
  },
  ko: {
    title: '쿠키 정책',
    intro: '{site}는 쿠키 및 유사한 기술을 사용합니다. 이 정책은 쿠키가 무엇인지, 어떤 쿠키를 사용하는지, 어떻게 관리할 수 있는지 설명합니다.',
    what: '쿠키란 무엇인가요?',
    whatBody: '쿠키는 웹사이트를 방문할 때 기기에 저장되는 작은 텍스트 파일입니다. 사이트가 작동하도록 돕고 사용자의 선택을 기억합니다.',
    cats: {
      'Strictly necessary': ['필수', '사이트 작동에 필요하며 끌 수 없습니다.'],
      Functional: ['기능', '언어 등 사용자 설정을 기억합니다.'],
      Analytics: ['분석', '방문자가 사이트를 어떻게 이용하는지 파악하는 데 도움을 줍니다.'],
      Marketing: ['마케팅', '관련성 있는 광고를 표시하는 데 사용됩니다.'],
    },
    cols: ['쿠키', '제공자', '목적', '보관 기간'],
    manage: '선택 관리',
    manageBody: '모든 페이지 하단의 쿠키 설정 링크에서 언제든지 동의를 변경하거나 철회할 수 있습니다.',
    updated: '최종 업데이트',
  },
  zh: {
    title: 'Cookie 政策',
    intro: '{site} 使用 Cookie 及类似技术。本政策说明它们是什么、我们使用哪些 Cookie 以及您如何控制它们。',
    what: '什么是 Cookie？',
    whatBody: 'Cookie 是您访问网站时存储在设备上的小型文本文件。它们帮助网站正常运行并记住您的选择。',
    cats: {
      'Strictly necessary': ['严格必要', '网站运行所必需，无法关闭。'],
      Functional: ['功能性', '记住您的偏好，例如语言。'],
      Analytics: ['分析', '帮助我们了解访问者如何使用网站。'],
      Marketing: ['营销', '用于展示相关广告。'],
    },
    cols: ['Cookie', '提供方', '用途', '期限'],
    manage: '管理您的选择',
    manageBody: '您可以随时通过每个页面底部的 Cookie 设置链接更改或撤回同意。',
    updated: '最后更新',
  },
};

export const RTL = new Set(['ar']);

/** The full policy as HTML, ready to host or embed. */
export function policyHtml(lang: string, site: string, cookies: CookieRow[], o: { heading: string; tableLabel: string; date: string }) {
  const t = POLICY_TEXT[lang] ?? POLICY_TEXT.en!;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cats = (Object.keys(t.cats) as Cat[]).filter((c) => cookies.some((k) => k.category === c));
  const cols = [o.tableLabel || t.cols[0], t.cols[1], t.cols[2], t.cols[3]];
  return `<!DOCTYPE html><html lang="${lang}" dir="${RTL.has(lang) ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(t.title)}</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:32px auto;color:#232323;line-height:1.5}h1,h2{color:${o.heading}}table{border-collapse:collapse;width:100%;margin:8px 0 20px}th,td{border:1px solid #ddd;padding:6px 8px;text-align:start;font-size:13px}th{background:#f4f4f4}</style></head><body>
<h1>${esc(t.title)}</h1><p><small>${esc(t.updated)}: ${o.date}</small></p><p>${esc(t.intro.replace('{site}', site))}</p>
<h2>${esc(t.what)}</h2><p>${esc(t.whatBody)}</p>
${cats
  .map((c) => `<h2>${esc(t.cats[c][0])}</h2><p>${esc(t.cats[c][1])}</p><table><tr>${cols.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${cookies
    .filter((k) => k.category === c)
    .map((k) => `<tr><td><code>${esc(k.name)}</code></td><td>${esc(k.provider)}</td><td>${esc(k.purpose)}</td><td>${esc(k.duration)}</td></tr>`)
    .join('')}</table>`)
  .join('\n')}
<h2>${esc(t.manage)}</h2><p>${esc(t.manageBody)}</p></body></html>`;
}
