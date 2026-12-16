import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { Link } from "react-router";
import { CONTACT_EMAIL, TESTFLIGHT_URL } from "../content/site";

/** Vietnamese guide for external testers joining the beta through the public TestFlight link. */
export function BetaInstall() {
  return (
    <div lang="vi" className="page pb-[4.5rem] pt-10 md:pb-24">
      <header className="mt-14 border-b border-line pb-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 transition-colors hover:text-accent"><ArrowLeft size={15} aria-hidden="true" /> Về trang Lilypad</Link>
        <h1 className="display title-page mt-5 max-w-[16ch]">Cài bản beta Lilypad qua TestFlight</h1>
        <p className="lede mt-5 max-w-[52ch]">Dùng thử tính năng mới trước khi phát hành chính thức. Chỉ mất khoảng 2–3 phút.</p>
        <a href={TESTFLIGHT_URL} className="btn btn-primary mt-8 inline-flex items-center gap-2">
          Tham gia beta trên TestFlight <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <p className="mt-3 text-sm text-ink-3">Hãy mở trang này trên iPad bạn muốn cài, rồi nhấn nút trên.</p>
      </header>

      <article className="prose-legal mt-10 min-w-0">
        <h2>Bạn cần chuẩn bị</h2>
        <ul>
          <li><strong>iPad</strong> chạy <strong>iPadOS 18 trở lên</strong>. Bản TestFlight này chỉ dành cho iPad. Bạn có thể tải bản dành cho Mac trên trang chủ Lilypad. Kiểm tra tại <strong>Cài đặt → Cài đặt chung → Giới thiệu</strong>.</li>
          <li><strong>Tài khoản Apple</strong> đã đăng nhập App Store trên iPad.</li>
          <li><strong>Kết nối mạng</strong> ổn định.</li>
        </ul>

        <h2>Bước 1: Cài ứng dụng TestFlight</h2>
        <ol>
          <li>Mở <strong>App Store</strong> trên iPad.</li>
          <li>Tìm <strong>“TestFlight”</strong>. Đây là ứng dụng chính thức của Apple, biểu tượng màu xanh dương có hình cánh quạt.</li>
          <li>Nhấn <strong>Nhận</strong> để cài đặt.</li>
        </ol>
        <blockquote>Nếu bạn đã có TestFlight, hãy bỏ qua bước này.</blockquote>

        <h2>Bước 2: Mở link mời tham gia</h2>
        <ol>
          <li>Trên iPad, nhấn nút <a href={TESTFLIGHT_URL}>Tham gia beta trên TestFlight</a> ở đầu trang.</li>
          <li>Trang TestFlight hiện ra. Nhấn <strong>Xem trong TestFlight</strong>.</li>
          <li>Ứng dụng TestFlight tự mở và hiển thị Lilypad.</li>
        </ol>
        <blockquote>Nếu bạn đang đọc trên máy tính, hãy gửi link trang này sang iPad rồi mở lại trên iPad.</blockquote>

        <h2>Bước 3: Chấp nhận và cài đặt</h2>
        <ol>
          <li>Trong TestFlight, nhấn <strong>Chấp nhận</strong>.</li>
          <li>Nhấn <strong>Cài đặt</strong>.</li>
          <li>Chờ tải xong. Biểu tượng Lilypad sẽ xuất hiện trên màn hình chính, có một <strong>chấm cam</strong> nhỏ cạnh tên để cho biết đây là bản beta.</li>
        </ol>
        <p>Xong! Bạn mở Lilypad và dùng như ứng dụng bình thường.</p>

        <h2>Cập nhật bản beta mới</h2>
        <ul>
          <li>TestFlight sẽ gửi thông báo khi có bản mới. Hãy cho phép TestFlight gửi thông báo khi được hỏi.</li>
          <li>Để cập nhật thủ công: mở <strong>TestFlight → Lilypad → Cập nhật</strong>.</li>
          <li>Để tự động cập nhật: mở <strong>TestFlight → Lilypad</strong> và bật <strong>Cập nhật tự động</strong>.</li>
          <li>Ghi chú phiên bản nằm ở mục <strong>Nội dung kiểm tra</strong> trong TestFlight. Bạn nên đọc mục này để biết tính năng mới cần thử.</li>
        </ul>
        <blockquote><strong>Dữ liệu của bạn được giữ nguyên</strong> khi cập nhật lên bản beta mới.</blockquote>

        <h2>Gửi góp ý và báo lỗi</h2>
        <p>Góp ý của bạn giúp Lilypad tốt hơn rất nhiều. Có hai cách gửi:</p>
        <h3>Cách 1: Chụp màn hình (khuyên dùng)</h3>
        <ol>
          <li>Khi gặp lỗi trong Lilypad, chụp màn hình bằng cách bấm đồng thời <strong>nút nguồn + nút tăng âm lượng</strong>.</li>
          <li>Nhấn vào ảnh thu nhỏ ở góc màn hình, rồi chọn <strong>Chia sẻ bản beta</strong> (Share Beta Feedback).</li>
          <li>Ghi ngắn gọn bạn đang làm gì và lỗi xảy ra thế nào, rồi nhấn <strong>Gửi</strong>.</li>
        </ol>
        <h3>Cách 2: Gửi từ TestFlight</h3>
        <p>Mở <strong>TestFlight → Lilypad → Gửi phản hồi beta</strong>.</p>
        <p>Nếu ứng dụng bị thoát đột ngột, khi mở lại iPad có thể hỏi bạn có muốn gửi báo cáo sự cố không. Hãy chọn <strong>Chia sẻ</strong> để giúp tìm ra lỗi nhanh hơn.</p>
        <p><strong>Một góp ý hữu ích nên có:</strong></p>
        <ul>
          <li>Bạn đang làm gì: ví dụ “viết ghi chú bằng Pencil rồi tìm kiếm”.</li>
          <li>Kết quả mong muốn và kết quả thực tế.</li>
          <li>Lỗi có lặp lại không, và cách để lặp lại.</li>
        </ul>
        <p>Bạn cũng có thể gửi email trực tiếp tới <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

        <h2>Lưu ý quan trọng</h2>
        <ul>
          <li><strong>Bản beta có thể còn lỗi.</strong> Hãy sao lưu các ghi chú quan trọng: dùng tính năng xuất của Lilypad, hoặc đảm bảo iCloud đang đồng bộ.</li>
          <li><strong>Mỗi bản beta có hạn 90 ngày.</strong> Sau 90 ngày, bản đó không mở được nữa. Thông thường sẽ có bản mới trước khi hết hạn; nếu không, hãy kiểm tra TestFlight để cập nhật.</li>
          <li><strong>Khi Lilypad phát hành chính thức trên App Store</strong>, bạn có thể cài bản chính thức. Bản này sẽ thay thế bản beta.</li>
          <li>Thông tin chia sẻ với nhà phát triển gồm: địa chỉ email Apple ID (nếu bạn tham gia bằng link công khai, Apple có thể ẩn email), thiết bị, phiên bản iPadOS, thông tin sự cố, và những góp ý bạn gửi.</li>
        </ul>

        <h2>Rời khỏi chương trình beta</h2>
        <p>Mở <strong>TestFlight → Lilypad → Ngừng kiểm tra</strong>, rồi xóa ứng dụng nếu muốn.</p>
        <blockquote>Xóa ứng dụng có thể làm mất ghi chú chưa được đồng bộ. Hãy xuất hoặc kiểm tra iCloud trước khi xóa.</blockquote>

        <h2>Xử lý sự cố thường gặp</h2>
        <table>
          <thead><tr><th>Vấn đề</th><th>Cách khắc phục</th></tr></thead>
          <tbody>
            <tr><td><strong>“Bản beta này đã đầy”</strong> (This beta is full)</td><td>Chương trình đã đủ số người tham gia. Hãy thử lại sau, khi có chỗ trống.</td></tr>
            <tr><td><strong>“Bản beta này không nhận thêm người kiểm tra”</strong></td><td>Link tạm đóng. Hãy liên hệ người gửi link.</td></tr>
            <tr><td><strong>Mở link nhưng không thấy nút cài đặt</strong></td><td>Kiểm tra bạn đã cài TestFlight chưa (bước 1), rồi mở lại link bằng Safari trên iPad.</td></tr>
            <tr><td><strong>Báo “không tương thích”</strong></td><td>iPad cần iPadOS 18 trở lên. Cập nhật tại <strong>Cài đặt → Cài đặt chung → Cập nhật phần mềm</strong>.</td></tr>
            <tr><td><strong>Không tải được / tải mãi không xong</strong></td><td>Kiểm tra mạng và dung lượng trống của iPad, rồi thử lại trong TestFlight.</td></tr>
            <tr><td><strong>Ứng dụng báo đã hết hạn</strong></td><td>Mở TestFlight và cài bản mới nhất.</td></tr>
            <tr><td><strong>Đăng nhập App Store bằng Apple ID khác</strong></td><td>TestFlight dùng Apple ID đang đăng nhập App Store. Kiểm tra tại <strong>Cài đặt → [Tên bạn] → Phương tiện &amp; Mục mua</strong>.</td></tr>
          </tbody>
        </table>

        <p>Cảm ơn bạn đã dùng thử Lilypad! 💚</p>
      </article>
    </div>
  );
}
