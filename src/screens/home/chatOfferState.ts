/** Obrolan yang ditunda dengan Lain kali; ditawarkan lagi setelah sesi berikutnya atau saat aplikasi dibuka ulang. */
export const postponedChats = new Set<number>()

export function offerChatAgain() {
  postponedChats.clear()
}
