import type { Locale } from "@/lib/i18n";

const files = [
  ["take", "para-your-take-live"],
  ["feedback", "para-teachers-note-live"],
  ["next", "para-next-try-live"],
] as const;

export const editorialHome = {
  en: {
    story: "How it works",
    cta: "Try for free",
    headline: "See the progress between lessons.",
    lead: "See the progress",
    endings: ["between lessons.", "from one take to the next."],
    summary:
      "Send a recording, hear your teacher’s feedback and know what to practise next.",
    belief: ["Feedback is a signal,", "not a verdict."],
    close: "Hear it. Understand it. Play again.",
    explore: "Explore PARA",
    concept: "App demo · Sample data",
    play: "Play demo",
    pause: "Pause demo",
    unavailable: "Playback unavailable. Select Play demo to try again.",
    chapters: [
      {
        title: "Your take.",
        copy: "Choose a practice recording and get it ready to send.",
        description:
          "A student chooses a video for a chord-change study. The selected file appears beside the score, and Send to teacher becomes available.",
      },
      {
        title: "Your teacher’s note.",
        copy: "See how your teacher reviews a specific moment and writes a note.",
        description:
          "The teacher selects the observation at 0:24 and drafts a note about slowing down the Am-to-C change and keeping the pulse even.",
      },
      {
        title: "Your next try.",
        copy: "Read your teacher’s reply, then return to the piece to practise again.",
        description:
          "The student reads feedback on the opening rhythm and the chord change, then returns to the assignment with the score and reference recording.",
      },
    ],
  },
  vi: {
    story: "Cách hoạt động",
    cta: "Dùng thử miễn phí",
    headline: "Thấy mình tiến bộ giữa các buổi học.",
    lead: "Thấy mình tiến bộ",
    endings: ["giữa các buổi học.", "qua từng bản thu."],
    summary:
      "Gửi bản thu, nghe nhận xét của giáo viên và biết nên luyện gì tiếp theo.",
    belief: ["Nhận xét là tín hiệu,", "không phải phán quyết."],
    close: "Nghe lại. Hiểu rõ. Chơi thêm lần nữa.",
    explore: "Khám phá PARA",
    concept: "Minh họa ứng dụng · Dữ liệu mẫu",
    play: "Phát bản minh họa",
    pause: "Tạm dừng",
    unavailable: "Chưa phát được. Hãy chọn Phát bản minh họa để thử lại.",
    chapters: [
      {
        title: "Bản thu của bạn.",
        copy: "Chọn bản thu luyện tập để chuẩn bị gửi cho giáo viên.",
        description:
          "Học viên chọn video bài tập chuyển hợp âm. Tệp đã chọn xuất hiện cạnh bản nhạc và nút gửi cho giáo viên được bật.",
      },
      {
        title: "Nhận xét của giáo viên.",
        copy: "Xem cách giáo viên nghe lại một đoạn cụ thể và viết nhận xét.",
        description:
          "Giáo viên chọn nhận xét ở giây 0:24 và soạn lời nhắn về cách chuyển từ La thứ sang Đô trưởng chậm hơn, giữ nhịp đều.",
      },
      {
        title: "Lần thử tiếp theo.",
        copy: "Đọc nhận xét của giáo viên rồi quay lại bài để luyện tiếp.",
        description:
          "Học viên đọc nhận xét về nhịp ở đoạn mở đầu và chỗ chuyển hợp âm, rồi quay lại bài tập có bản nhạc và video hướng dẫn.",
      },
    ],
  },
} as const;

export function showcaseDemos(locale: Locale) {
  return files.map(([id, file], index) => ({
    id,
    src: `/brand/para/demos/${file}.mp4`,
    poster: `/brand/para/demos/${id}-poster.webp`,
    ...editorialHome[locale].chapters[index],
  }));
}
