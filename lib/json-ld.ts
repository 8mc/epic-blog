/**
 * 安全序列化 JSON-LD：转义 `<`、`>`、`&` 与 Unicode 行分隔符，
 * 防止文章 frontmatter 中的 `</script>` 提前闭合内联脚本标签。
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
