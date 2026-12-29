/** Русский */
import type { Messages } from './en';

/** Chooses the Russian plural form for n: one (1, 21), few (2–4, 22–24), many (0, 5–20, 25…) */
function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const bits = (n: number) => `${n} ${plural(n, 'бит', 'бита', 'бит')}`;
const bytes = (n: number) => `${n} ${plural(n, 'байт', 'байта', 'байт')}`;

export const ru: Messages = {
  site: {
    title: 'JWT Debugger',
    description: 'Декодирование, кодирование и проверка JWT полностью в браузере',
    menuLabel: 'Главное меню',
    menu: {
      decoder: 'Декодер',
      decoderDesc: 'Анализ и проверка JWT',
      encoder: 'Кодировщик',
      encoderDesc: 'Создание и подпись JWT',
      jwtSpec: 'Спецификация JWT',
      jwtSpecDesc: 'Структура и безопасное использование',
      urlSpec: 'Параметры URL',
      urlSpecDesc: 'Предзаполнение через ссылки',
    },
    notice: 'Всё выполняется в браузере. Токены и ключи никуда не отправляются.',
    settings: {
      language: 'Язык',
      theme: 'Тема',
      themeSystem: 'Системная',
      themeLight: 'Светлая',
      themeDark: 'Тёмная',
    },
    specLinks: 'Спецификации:',
    backToTool: 'Вернуться в JWT Debugger',
  },
  docs: {
    jwtSpecTitle: 'Спецификация JWT - JWT Debugger',
    jwtSpecDescription: 'Описание спецификации JWT (JSON Web Token)',
    urlSpecTitle: 'Параметры URL - JWT Debugger',
    urlSpecDescription: 'Спецификация параметров URL в JWT Debugger',
  },
  decoder: {
    panelLabel: 'Декодер',
    encodedTitle: 'Закодированный JWT',
    share: 'Скопировать ссылку',
    clear: 'Очистить',
    editInEncoder: 'Изменить в кодировщике',
    tokenLabel: 'Закодированный JWT',
    tokenPlaceholder: 'Вставьте JWT сюда',
    shareNote: 'Ссылка для обмена содержит только токен, но никогда не содержит ключ.',
    header: 'Заголовок',
    headerDetails: 'Описание параметров',
    payload: 'Полезная нагрузка',
    payloadDetails: 'Описание claims',
    verifyTitle: 'Проверка подписи',
    tokenValid: 'Это корректно сформированный JWT',
    tokenHasWarnings: 'Декодировано (есть предупреждения о несоответствии спецификации)',
    noAlg: 'В заголовке нет alg, поэтому подпись невозможно проверить',
    algInvalid: 'alg не является строкой, поэтому подпись невозможно проверить',
    algNone: 'alg равен none, поэтому проверять нечего: подписи нет',
    verifyIdle: 'Введите ключ, чтобы проверить подпись',
    verifyValid: 'Подпись подтверждена',
    verifyInvalid: 'Недействительная подпись',
    verifyError: (detail) => `Не удалось проверить: ${detail}`,
  },
  encoder: {
    panelLabel: 'Кодировщик',
    header: 'Заголовок',
    algorithm: 'Алгоритм',
    algGroups: {
      mldsa: 'ML-DSA (постквантовые)',
      none: 'Без защиты',
    },
    headerLabel: 'JSON заголовка',
    payload: 'Полезная нагрузка',
    setIat: 'iat = сейчас',
    setExp: 'exp = через 1 час',
    payloadLabel: 'JSON полезной нагрузки',
    keyTitle: 'Ключ подписи',
    outputTitle: 'Сгенерированный JWT',
    share: 'Скопировать ссылку',
    copy: 'Копировать',
    openInDecoder: 'Проверить в декодере',
    shareNote:
      'Ссылка для обмена содержит только заголовок и полезную нагрузку, но никогда не содержит ключ.',
    signedWithoutAlg: (alg) =>
      `В заголовке нет alg, поэтому токен подписан выбранным алгоритмом ${alg}. Получатели должны заранее знать алгоритм`,
    signError: (detail) => `Не удалось подписать: ${detail}`,
    headerInvalid: (detail) => `Некорректный JSON заголовка: ${detail}`,
    payloadInvalid: (detail) => `Некорректный JSON полезной нагрузки: ${detail}`,
  },
  keyPanel: {
    secretLabel: 'Секрет',
    secretBase64: 'В кодировке Base64',
    secretDecoded: (variant, n) => `Декодировано как ${variant}: ${bytes(n)} (${bits(n * 8)})`,
    publicKeyLabel: 'Открытый ключ (PEM / JWK / JWKS / сертификат X.509)',
    privateKeyLabel: 'Закрытый ключ (PKCS#8 PEM / JWK)',
    generatedPublicKeyLabel: 'Соответствующий открытый ключ (для проверки)',
    generateKeyPair: 'Сгенерировать пример пары ключей',
    generating: 'Генерация…',
  },
  common: {
    unsupportedAlg: (alg) => `Алгоритм ${alg} не поддерживается`,
    algUnavailable: (alg) =>
      `Этот браузер не поддерживает ${alg} (нет поддержки в WebCrypto). Попробуйте более новый браузер`,
    unavailableSuffix: ' (не поддерживается этим браузером)',
    copied: 'Скопировано',
    copyFailed: 'Не удалось скопировать',
    specPrefix: 'Спецификация: ',
    dateOutOfRange: 'Невозможно преобразовать в дату',
    notJsonObject: 'Не является объектом JSON',
    withDetail: (message, detail) => `${message} (${detail})`,
    withReason: (message, reason) => `${message}: ${reason}`,
    describeChar: (char) =>
      char === ' ' || char === '\u3000' ? 'пробел' : char === '\t' ? 'табуляция' : `«${char}»`,
  },
  decodeErrors: {
    empty: 'Вставьте JWT',
    jwe: 'JWE (зашифрованный JWT) не поддерживается',
    'segment-count': 'JWT должен состоять из трёх сегментов: header.payload.signature',
    'header-encoding': 'Заголовок не является корректным base64url',
    'header-json': 'Заголовок не является корректным JSON',
    'header-not-object': 'Заголовок не является объектом JSON',
    'payload-encoding': 'Полезная нагрузка не является корректным base64url (UTF-8)',
    'signature-encoding': 'Подпись не является корректным base64url',
  },
  keyErrors: {
    empty: 'Ключ не введён',
    base64: 'Секрет не является корректным base64',
    'unsupported-pem':
      'Этот формат PEM не поддерживается. Преобразуйте ключ в PKCS#8 / SPKI (например, openssl pkcs8 -topk8 -nocrypt / openssl pkey -pubout)',
    'unknown-format': 'Нераспознанный формат ключа (введите PEM, JWK или JWKS)',
    'jwk-not-private': 'Для подписи нужен закрытый JWK (содержащий "d" или "priv")',
    'import-failed': 'Не удалось импортировать ключ',
  },
  base64Errors: {
    'invalid-char': 'Содержит символ, недопустимый в base64',
    'mixed-alphabet':
      'Смешаны символы стандартного base64 (+ /) и символы base64url (- _)',
    'bad-length': 'Некорректная длина (по-видимому, текст base64 обрезан)',
    'bad-padding': 'Некорректное положение или количество символов дополнения (=)',
    'non-canonical': 'Некорректный последний символ (текст base64 заканчивается неправильно)',
  },
  claimDescriptions: {
    iss: 'Издатель',
    sub: 'Субъект',
    aud: 'Аудитория',
    exp: 'Время истечения срока действия',
    nbf: 'Не действителен до',
    iat: 'Время выпуска',
    jti: 'Идентификатор JWT',
    name: 'Полное имя',
    given_name: 'Имя',
    family_name: 'Фамилия',
    email: 'Адрес электронной почты',
    email_verified: 'Адрес электронной почты подтверждён',
    auth_time: 'Время аутентификации',
    nonce: 'Значение для защиты от атак повторного воспроизведения',
    azp: 'Авторизованная сторона',
    scope: 'Область доступа (scope)',
    updated_at: 'Время последнего обновления',
  },
  headerDescriptions: {
    alg: 'Алгоритм подписи',
    typ: 'Тип медиаданных токена (обычно "JWT")',
    cty: 'Тип содержимого',
    kid: 'Идентификатор ключа',
    jku: 'URL набора JWK',
    jwk: 'Открытый ключ (JWK)',
    x5u: 'URL X.509',
    x5c: 'Цепочка сертификатов X.509',
    x5t: 'Отпечаток SHA-1 сертификата X.509',
    'x5t#S256': 'Отпечаток SHA-256 сертификата X.509',
    crit: 'Критические расширения',
  },
  specWarnings: {
    'alg-missing': () => 'В заголовке нет alg. alg — обязательный параметр заголовка',
    'alg-invalid': () => 'alg должен быть строкой',
    'alg-none': () =>
      'Токены с "alg": "none" не подписаны, поэтому подделку невозможно обнаружить. Получатели не должны принимать их, если это явно не разрешено',
    'none-with-signature': () =>
      'Подпись не пуста, хотя "alg" равен "none". Подпись незащищённого JWS должна быть пустой последовательностью октетов',
    'payload-not-json': () =>
      'Полезная нагрузка не является JSON. Набор claims JWT должен быть объектом JSON',
    'payload-not-object': () =>
      'Полезная нагрузка не является объектом JSON. Набор claims JWT должен быть объектом JSON',
    'claim-not-numeric-date': (w) =>
      `${w.claim} должен быть NumericDate (число секунд с 1970-01-01T00:00:00Z)`,
    'claim-not-string': (w) => `${w.claim} должен быть строкой`,
    'aud-invalid': () => 'aud должен быть строкой или массивом строк',
    expired: () => 'Срок действия токена истёк (exp)',
    'not-yet-valid': () => 'Токен ещё не действителен (nbf)',
    'hmac-key-short': (w) =>
      `Длина секрета — ${bits(w.bits)}. Для ${w.alg} нужен ключ не короче выходного значения хеш-функции (${bits(w.required)})`,
  },
};
