import { stringify } from 'lossless-json'
import { createOperatorsApi } from '../features/core/operators/operators.api'

const roles = [
  { id: 1, title: 'مدیریت دسترسی' },
  { id: 2, title: 'پشتیبانی' },
  { id: 3, title: 'عملیات شبکه' },
  { id: 4, title: 'فروش' },
]

const names = [
  ['آرمان', 'رضایی'], ['سارا', 'احمدی'], ['علی', 'محمدی'], ['نیلوفر', 'حسینی'],
  ['کیان', 'کریمی'], ['مهسا', 'یزدانی'], ['پارسا', 'صادقی'], ['مریم', 'موسوی'],
  ['سوگند', 'رستمی'], ['رضا', 'کیانی'], ['آیدا', 'نوری'], ['رامین', 'فلاح'],
  ['هلیا', 'نجفی'], ['عرفان', 'جعفری'], ['بهار', 'مرادی'], ['کیانا', 'مهدوی'],
  ['رها', 'بهرامی'], ['Amir', 'Rahimi'], ['مهدی', 'آقایی'], ['لیلا', 'شریفی'],
  ['یاسمین', 'کاظمی'], ['شهاب', 'امیری'], ['نسترن', 'صفری'], ['ماهان', 'عابدی'],
] as const

const operators = Array.from({ length: 47 }, (_, index) => {
  const number = index + 1
  const name = names[index % names.length] ?? names[0]
  const first = index < names.length ? name[0] : name[0] + ' ' + (index % 2 === 0 ? 'سید' : 'محمد')
  return {
    id: number === 47 ? 9223372036854775807n : number,
    first_name: first,
    last_name: name[1],
    username: `operator-${String(number).padStart(3, '0')}`,
    email: index % 4 === 0 ? null : `operator.${number}@papilio.example`,
    role_id: index % 4 + 1,
    is_active: index % 6 !== 4,
    is_super_admin: index === 0,
    created_at: new Date(Date.UTC(2026, 7, number, 9, 30)).toISOString(),
    updated_at: new Date(Date.UTC(2026, 9, number, 13, 10)).toISOString(),
  }
})

function response(body: unknown, status = 200) {
  return new Response(stringify(body) ?? '', { headers: { 'Content-Type': 'application/json' }, status })
}

function paginate<T>(records: T[], params: URLSearchParams) {
  const page = Number(params.get('page') ?? '1')
  const rows = Number(params.get('per_page') ?? '20')
  const offset = (page - 1) * rows
  const totalPages = Math.ceil(records.length / rows)
  return response({
    success: true, data: records.slice(offset, offset + rows),
    meta: { total_items: records.length, total_pages: totalPages, has_prev: page > 1, has_next: page < totalPages },
  })
}

function record<T extends { id: number | bigint }>(records: T[], id: string) {
  const match = records.find(row => String(row.id) === id)
  return match
    ? response({ success: true, data: match })
    : response({ success: false, error: { message_code: 'not_found', message: 'Record not found' } }, 404)
}

function wait(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve()
    }, 145)
    function cancel() {
      window.clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}

export const previewOperators = createOperatorsApi(async (path, signal) => {
  await wait(signal)
  const url = new URL(path, 'https://papilio.invalid')
  const parts = url.pathname.split('/')
  const key = parts[3]
  const params = url.searchParams
  if (parts[2] === 'users') {
    if (key) return record(operators, key)
    const q = params.get('q')?.toLocaleLowerCase() ?? ''
    const role = params.get('role_id')
    const active = params.get('is_active')
    return paginate(operators.filter(row =>
      (!q || `${row.first_name} ${row.last_name}`.toLocaleLowerCase().includes(q) || row.username.includes(q)) &&
      (role === null || String(row.role_id) === role) &&
      (active === null || String(row.is_active) === active),
    ), params)
  }
  if (key) return record(roles, key)
  const title = params.get('title')?.toLocaleLowerCase() ?? ''
  return paginate(roles.filter(role => role.title.toLocaleLowerCase().includes(title)), params)
})
