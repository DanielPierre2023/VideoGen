import { createContext, useContext } from 'react';

export const LANGS = ['en-US', 'pt-BR', 'ko-KR', 'es-MX', 'de-DE', 'fr-FR', 'ja-JP', 'es-ES', 'it-IT', 'id-ID', 'zh-HK', 'th-TH', 'tr-TR', 'uk-UA', 'ru-RU', 'pl-PL', 'vi-VN', 'zh-CN', 'nl-NL'] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_NAMES: Record<string, string> = {
  'en-US': 'English', 'pt-BR': 'Português', 'de-DE': 'Deutsch', 'fr-FR': 'Français', 'es-ES': 'Español (España)', 'es-MX': 'Español (México)',
  'zh-CN': '简体中文', 'zh-HK': '繁體中文', 'ja-JP': '日本語', 'ko-KR': '한국어', 'it-IT': 'Italiano', 'nl-NL': 'Nederlands', 'pl-PL': 'Polski',
  'ru-RU': 'Русский', 'tr-TR': 'Türkçe', 'uk-UA': 'Українська', 'vi-VN': 'Tiếng Việt', 'th-TH': 'ภาษาไทย', 'id-ID': 'Bahasa Indonesia',
};
export const GROUP_NAMES: Record<string, string> = { es: 'Español', zh: '中文' };

const en = {
  skip: 'Skip to main content',
  language: 'Language',
  options: 'Sign-in options',
  google: 'Sign in with Google',
  apple: 'Sign in with Apple',
  claude: 'Sign in with Claude',
  useEmail: 'Use email',
  useSso: 'Use SSO',
  enterEmail: 'Enter your email',
  sendLinkA: 'Send a secure ',
  sendLinkB: 'magic link',
  usePassword: 'Use password',
  back: 'Back',
  enterWorkEmail: 'Enter your work email',
  signInSso: 'Sign in with SSO',
  enterPassword: 'Enter password',
  logIn: 'Log in',
  forgot: 'Forgot password?',
  useEmailLink: 'Use email link',
  sendReset: 'Send reset email',
  resetTitle: 'Reset your password',
  resetText: 'Enter your email and we will send you a link to choose a new password.',
  sentTitle: 'Log in link is on the way',
  sentText: 'We sent a log in link to {email}. Use the link to log in to your account.',
  resetSentTitle: 'Check your inbox',
  resetSentText: 'If an account exists for {email}, a reset link is on its way.',
  differentEmail: 'Use a different email',
  notConnected: 'This copy is not connected to a sign-in service.',
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  choices: 'Your Privacy Choices',
  cookiesTitle: 'Manage cookies',
  cookiesText: 'We use cookies, including from advertising partners, to measure and improve our ads. Ad cookies stay off unless you click Accept. You can change your choice anytime under',
  accept: 'Accept',
  reject: 'Reject',
  close: 'Close',
  pdText: 'Choose which optional cookies we may use. Cookies the site needs to work are always on.',
  adTitle: 'Advertising cookies',
  adText: 'Used with our advertising partners to measure and improve our ads.',
  anTitle: 'Analytics cookies',
  anText: 'Help us understand how the site is used.',
  save: 'Save',
};
export type Strings = typeof en;
type Partial = { [K in keyof Strings]?: string };

const es: Partial = { language: 'Idioma', google: 'Iniciar sesión con Google', apple: 'Iniciar sesión con Apple', claude: 'Iniciar sesión con Claude', useEmail: 'Usar correo', useSso: 'Usar SSO', enterEmail: 'Introduce tu correo', sendLinkA: 'Enviar un ', sendLinkB: 'enlace mágico', usePassword: 'Usar contraseña', back: 'Atrás', enterWorkEmail: 'Introduce tu correo de trabajo', signInSso: 'Iniciar sesión con SSO', enterPassword: 'Introduce la contraseña', logIn: 'Iniciar sesión', forgot: '¿Olvidaste tu contraseña?', useEmailLink: 'Usar enlace por correo', terms: 'Términos del servicio', privacy: 'Política de privacidad', choices: 'Tus opciones de privacidad', cookiesTitle: 'Gestionar cookies', accept: 'Aceptar', reject: 'Rechazar', save: 'Guardar', close: 'Cerrar' };

const T: Record<string, Partial> = {
  'en-US': {},
  'es-ES': es,
  'es-MX': { ...es, enterEmail: 'Ingresa tu correo', enterWorkEmail: 'Ingresa tu correo de trabajo', enterPassword: 'Ingresa la contraseña' },
  'pt-BR': { language: 'Idioma', google: 'Entrar com Google', apple: 'Entrar com Apple', claude: 'Entrar com Claude', useEmail: 'Usar e-mail', useSso: 'Usar SSO', enterEmail: 'Digite seu e-mail', sendLinkA: 'Enviar um ', sendLinkB: 'link mágico', usePassword: 'Usar senha', back: 'Voltar', enterWorkEmail: 'Digite seu e-mail corporativo', signInSso: 'Entrar com SSO', enterPassword: 'Digite a senha', logIn: 'Entrar', forgot: 'Esqueceu a senha?', useEmailLink: 'Usar link por e-mail', terms: 'Termos de Serviço', privacy: 'Política de Privacidade', choices: 'Suas escolhas de privacidade', cookiesTitle: 'Gerenciar cookies', accept: 'Aceitar', reject: 'Recusar', save: 'Salvar', close: 'Fechar' },
  'de-DE': { language: 'Sprache', google: 'Mit Google anmelden', apple: 'Mit Apple anmelden', claude: 'Mit Claude anmelden', useEmail: 'E-Mail verwenden', useSso: 'SSO verwenden', enterEmail: 'E-Mail-Adresse eingeben', sendLinkA: 'Sicheren ', sendLinkB: 'Magic Link senden', usePassword: 'Passwort verwenden', back: 'Zurück', enterWorkEmail: 'Geschäftliche E-Mail eingeben', signInSso: 'Mit SSO anmelden', enterPassword: 'Passwort eingeben', logIn: 'Anmelden', forgot: 'Passwort vergessen?', useEmailLink: 'E-Mail-Link verwenden', terms: 'Nutzungsbedingungen', privacy: 'Datenschutzerklärung', choices: 'Ihre Datenschutzoptionen', cookiesTitle: 'Cookies verwalten', accept: 'Akzeptieren', reject: 'Ablehnen', save: 'Speichern', close: 'Schließen' },
  'fr-FR': { language: 'Langue', google: 'Se connecter avec Google', apple: 'Se connecter avec Apple', claude: 'Se connecter avec Claude', useEmail: 'Utiliser l’e-mail', useSso: 'Utiliser le SSO', enterEmail: 'Saisissez votre e-mail', sendLinkA: 'Envoyer un ', sendLinkB: 'lien magique', usePassword: 'Utiliser un mot de passe', back: 'Retour', enterWorkEmail: 'Saisissez votre e-mail professionnel', signInSso: 'Se connecter avec le SSO', enterPassword: 'Saisissez le mot de passe', logIn: 'Se connecter', forgot: 'Mot de passe oublié ?', useEmailLink: 'Utiliser un lien e-mail', terms: 'Conditions d’utilisation', privacy: 'Politique de confidentialité', choices: 'Vos choix de confidentialité', cookiesTitle: 'Gérer les cookies', accept: 'Accepter', reject: 'Refuser', save: 'Enregistrer', close: 'Fermer' },
  'it-IT': { language: 'Lingua', google: 'Accedi con Google', apple: 'Accedi con Apple', claude: 'Accedi con Claude', useEmail: 'Usa email', useSso: 'Usa SSO', enterEmail: 'Inserisci la tua email', sendLinkA: 'Invia un ', sendLinkB: 'link magico', usePassword: 'Usa password', back: 'Indietro', enterWorkEmail: 'Inserisci la tua email di lavoro', signInSso: 'Accedi con SSO', enterPassword: 'Inserisci la password', logIn: 'Accedi', forgot: 'Password dimenticata?', useEmailLink: 'Usa link email', terms: 'Termini di servizio', privacy: 'Informativa sulla privacy', choices: 'Le tue scelte sulla privacy', cookiesTitle: 'Gestisci i cookie', accept: 'Accetta', reject: 'Rifiuta', save: 'Salva', close: 'Chiudi' },
  'nl-NL': { language: 'Taal', google: 'Inloggen met Google', apple: 'Inloggen met Apple', claude: 'Inloggen met Claude', useEmail: 'E-mail gebruiken', useSso: 'SSO gebruiken', enterEmail: 'Voer je e-mailadres in', sendLinkA: 'Stuur een ', sendLinkB: 'magische link', usePassword: 'Wachtwoord gebruiken', back: 'Terug', enterWorkEmail: 'Voer je zakelijke e-mail in', signInSso: 'Inloggen met SSO', enterPassword: 'Voer wachtwoord in', logIn: 'Inloggen', forgot: 'Wachtwoord vergeten?', useEmailLink: 'E-maillink gebruiken', terms: 'Servicevoorwaarden', privacy: 'Privacybeleid', choices: 'Jouw privacykeuzes', cookiesTitle: 'Cookies beheren', accept: 'Accepteren', reject: 'Weigeren', save: 'Opslaan', close: 'Sluiten' },
  'pl-PL': { language: 'Język', google: 'Zaloguj się przez Google', apple: 'Zaloguj się przez Apple', claude: 'Zaloguj się przez Claude', useEmail: 'Użyj e-maila', useSso: 'Użyj SSO', enterEmail: 'Wpisz swój e-mail', sendLinkA: 'Wyślij ', sendLinkB: 'magiczny link', usePassword: 'Użyj hasła', back: 'Wstecz', enterWorkEmail: 'Wpisz służbowy e-mail', signInSso: 'Zaloguj się przez SSO', enterPassword: 'Wpisz hasło', logIn: 'Zaloguj się', forgot: 'Nie pamiętasz hasła?', useEmailLink: 'Użyj linku e-mail', terms: 'Warunki korzystania', privacy: 'Polityka prywatności', choices: 'Twoje wybory prywatności', cookiesTitle: 'Zarządzaj plikami cookie', accept: 'Akceptuj', reject: 'Odrzuć', save: 'Zapisz', close: 'Zamknij' },
  'tr-TR': { language: 'Dil', google: 'Google ile giriş yap', apple: 'Apple ile giriş yap', claude: 'Claude ile giriş yap', useEmail: 'E-posta kullan', useSso: 'SSO kullan', enterEmail: 'E-postanızı girin', sendLinkA: 'Güvenli bir ', sendLinkB: 'sihirli bağlantı gönder', usePassword: 'Şifre kullan', back: 'Geri', enterWorkEmail: 'İş e-postanızı girin', signInSso: 'SSO ile giriş yap', enterPassword: 'Şifreyi girin', logIn: 'Giriş yap', forgot: 'Şifrenizi mi unuttunuz?', useEmailLink: 'E-posta bağlantısı kullan', terms: 'Hizmet Şartları', privacy: 'Gizlilik Politikası', choices: 'Gizlilik Tercihleriniz', cookiesTitle: 'Çerezleri yönet', accept: 'Kabul et', reject: 'Reddet', save: 'Kaydet', close: 'Kapat' },
  'id-ID': { language: 'Bahasa', google: 'Masuk dengan Google', apple: 'Masuk dengan Apple', claude: 'Masuk dengan Claude', useEmail: 'Gunakan email', useSso: 'Gunakan SSO', enterEmail: 'Masukkan email Anda', sendLinkA: 'Kirim ', sendLinkB: 'tautan ajaib', usePassword: 'Gunakan kata sandi', back: 'Kembali', enterWorkEmail: 'Masukkan email kerja Anda', signInSso: 'Masuk dengan SSO', enterPassword: 'Masukkan kata sandi', logIn: 'Masuk', forgot: 'Lupa kata sandi?', useEmailLink: 'Gunakan tautan email', terms: 'Ketentuan Layanan', privacy: 'Kebijakan Privasi', choices: 'Pilihan Privasi Anda', cookiesTitle: 'Kelola cookie', accept: 'Terima', reject: 'Tolak', save: 'Simpan', close: 'Tutup' },
  'vi-VN': { language: 'Ngôn ngữ', google: 'Đăng nhập bằng Google', apple: 'Đăng nhập bằng Apple', claude: 'Đăng nhập bằng Claude', useEmail: 'Dùng email', useSso: 'Dùng SSO', enterEmail: 'Nhập email của bạn', sendLinkA: 'Gửi ', sendLinkB: 'liên kết đăng nhập', usePassword: 'Dùng mật khẩu', back: 'Quay lại', enterWorkEmail: 'Nhập email công việc', signInSso: 'Đăng nhập bằng SSO', enterPassword: 'Nhập mật khẩu', logIn: 'Đăng nhập', forgot: 'Quên mật khẩu?', useEmailLink: 'Dùng liên kết email', terms: 'Điều khoản dịch vụ', privacy: 'Chính sách quyền riêng tư', choices: 'Lựa chọn quyền riêng tư', cookiesTitle: 'Quản lý cookie', accept: 'Chấp nhận', reject: 'Từ chối', save: 'Lưu', close: 'Đóng' },
  'ru-RU': { language: 'Язык', google: 'Войти через Google', apple: 'Войти через Apple', claude: 'Войти через Claude', useEmail: 'По почте', useSso: 'Через SSO', enterEmail: 'Введите email', sendLinkA: 'Отправить ', sendLinkB: 'ссылку для входа', usePassword: 'Войти с паролем', back: 'Назад', enterWorkEmail: 'Введите рабочий email', signInSso: 'Войти через SSO', enterPassword: 'Введите пароль', logIn: 'Войти', forgot: 'Забыли пароль?', useEmailLink: 'Ссылка по почте', terms: 'Условия использования', privacy: 'Политика конфиденциальности', choices: 'Настройки конфиденциальности', cookiesTitle: 'Настройки cookie', accept: 'Принять', reject: 'Отклонить', save: 'Сохранить', close: 'Закрыть' },
  'uk-UA': { language: 'Мова', google: 'Увійти через Google', apple: 'Увійти через Apple', claude: 'Увійти через Claude', useEmail: 'Через пошту', useSso: 'Через SSO', enterEmail: 'Введіть email', sendLinkA: 'Надіслати ', sendLinkB: 'посилання для входу', usePassword: 'Увійти з паролем', back: 'Назад', enterWorkEmail: 'Введіть робочий email', signInSso: 'Увійти через SSO', enterPassword: 'Введіть пароль', logIn: 'Увійти', forgot: 'Забули пароль?', useEmailLink: 'Посилання поштою', terms: 'Умови використання', privacy: 'Політика конфіденційності', choices: 'Налаштування конфіденційності', cookiesTitle: 'Налаштування cookie', accept: 'Прийняти', reject: 'Відхилити', save: 'Зберегти', close: 'Закрити' },
  'ja-JP': { language: '言語', google: 'Google でログイン', apple: 'Apple でログイン', claude: 'Claude でログイン', useEmail: 'メールを使用', useSso: 'SSO を使用', enterEmail: 'メールアドレスを入力', sendLinkA: '安全な', sendLinkB: 'ログインリンクを送信', usePassword: 'パスワードを使用', back: '戻る', enterWorkEmail: '勤務先のメールアドレスを入力', signInSso: 'SSO でログイン', enterPassword: 'パスワードを入力', logIn: 'ログイン', forgot: 'パスワードをお忘れですか？', useEmailLink: 'メールリンクを使用', terms: '利用規約', privacy: 'プライバシーポリシー', choices: 'プライバシーの選択', cookiesTitle: 'Cookie の管理', accept: '同意する', reject: '拒否する', save: '保存', close: '閉じる' },
  'ko-KR': { language: '언어', google: 'Google로 로그인', apple: 'Apple로 로그인', claude: 'Claude로 로그인', useEmail: '이메일 사용', useSso: 'SSO 사용', enterEmail: '이메일 입력', sendLinkA: '안전한 ', sendLinkB: '로그인 링크 보내기', usePassword: '비밀번호 사용', back: '뒤로', enterWorkEmail: '회사 이메일 입력', signInSso: 'SSO로 로그인', enterPassword: '비밀번호 입력', logIn: '로그인', forgot: '비밀번호를 잊으셨나요?', useEmailLink: '이메일 링크 사용', terms: '서비스 약관', privacy: '개인정보 처리방침', choices: '개인정보 선택', cookiesTitle: '쿠키 관리', accept: '동의', reject: '거부', save: '저장', close: '닫기' },
  'zh-CN': { language: '语言', google: '使用 Google 登录', apple: '使用 Apple 登录', claude: '使用 Claude 登录', useEmail: '使用邮箱', useSso: '使用 SSO', enterEmail: '输入你的邮箱', sendLinkA: '发送安全的', sendLinkB: '登录链接', usePassword: '使用密码', back: '返回', enterWorkEmail: '输入你的工作邮箱', signInSso: '使用 SSO 登录', enterPassword: '输入密码', logIn: '登录', forgot: '忘记密码？', useEmailLink: '使用邮件链接', terms: '服务条款', privacy: '隐私政策', choices: '你的隐私选择', cookiesTitle: '管理 Cookie', accept: '接受', reject: '拒绝', save: '保存', close: '关闭' },
  'zh-HK': { language: '語言', google: '使用 Google 登入', apple: '使用 Apple 登入', claude: '使用 Claude 登入', useEmail: '使用電郵', useSso: '使用 SSO', enterEmail: '輸入你的電郵', sendLinkA: '發送安全的', sendLinkB: '登入連結', usePassword: '使用密碼', back: '返回', enterWorkEmail: '輸入你的工作電郵', signInSso: '使用 SSO 登入', enterPassword: '輸入密碼', logIn: '登入', forgot: '忘記密碼？', useEmailLink: '使用電郵連結', terms: '服務條款', privacy: '私隱政策', choices: '你的私隱選擇', cookiesTitle: '管理 Cookie', accept: '接受', reject: '拒絕', save: '儲存', close: '關閉' },
  'th-TH': { language: 'ภาษา', google: 'ลงชื่อเข้าใช้ด้วย Google', apple: 'ลงชื่อเข้าใช้ด้วย Apple', claude: 'ลงชื่อเข้าใช้ด้วย Claude', useEmail: 'ใช้อีเมล', useSso: 'ใช้ SSO', enterEmail: 'กรอกอีเมลของคุณ', sendLinkA: 'ส่ง', sendLinkB: 'ลิงก์เข้าสู่ระบบ', usePassword: 'ใช้รหัสผ่าน', back: 'ย้อนกลับ', enterWorkEmail: 'กรอกอีเมลที่ทำงาน', signInSso: 'ลงชื่อเข้าใช้ด้วย SSO', enterPassword: 'กรอกรหัสผ่าน', logIn: 'เข้าสู่ระบบ', forgot: 'ลืมรหัสผ่าน?', useEmailLink: 'ใช้ลิงก์อีเมล', terms: 'ข้อกำหนดการให้บริการ', privacy: 'นโยบายความเป็นส่วนตัว', choices: 'ตัวเลือกความเป็นส่วนตัว', cookiesTitle: 'จัดการคุกกี้', accept: 'ยอมรับ', reject: 'ปฏิเสธ', save: 'บันทึก', close: 'ปิด' },
};

export function stringsFor(lang: string): Strings {
  return { ...en, ...(T[lang] ?? {}) } as Strings;
}

export const I18n = createContext<{ lang: string; t: Strings; setLang: (l: string) => void }>({
  lang: 'en-US', t: en, setLang: () => {},
});
export const useI18n = () => useContext(I18n);
