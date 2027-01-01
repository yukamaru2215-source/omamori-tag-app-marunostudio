// Cloudflare の Secret を読む。
// 貼るときに「名前=値」の形で入ってしまっても、値だけを取り出して使う（前後の空白や引用符も外す）
export function secret(name: string): string {
  let v = (process.env[name] ?? '').trim()
  if (v.startsWith(`${name}=`)) v = v.slice(name.length + 1).trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
  return v
}
