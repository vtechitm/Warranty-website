import type { CeramillImage } from "./ceramill-landing";

/**
 * Starting articles for the Ceramill site, one per search intent, linked to each other. The marketing team edits them
 * afterwards in Admin › Thương hiệu › Bài viết. Facts checked on 2026-12-24:
 *  - product figures: amanngirrbach.com/en-gb/catalog/zirconia (three-point bending, ISO 6872, measured by the maker)
 *  - company history: amanngirrbach.com/en-gb/about-us; Zolid launch in 2012: dental-tribune.com
 *  - clinical statements: Cleveland Clinic and the PubMed reviews linked in each article
 * The factory is named only as Europe (châu Âu), at the brand's request. {{key|caption}} is replaced by a stored picture.
 * Published in array order, the last one newest.
 */
export type CeramillArticle = { slug: string; title: string; excerpt: string; cover: CeramillImage; body: string };

const MAKER = "https://www.amanngirrbach.com/en-gb/catalog/zirconia/";
const ABOUT = "https://www.amanngirrbach.com/en-gb/about-us/";
const CLINIC = "https://my.clevelandclinic.org/health/treatments/10923-dental-crowns";
const pubmed = (id: number) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;

export const CERAMILL_ARTICLES: CeramillArticle[] = [
  {
    slug: "hang-amann-girrbach",
    title: "Amann Girrbach: hãng đứng sau răng sứ Ceramill",
    excerpt: "Amann Girrbach là hãng nha khoa châu Âu làm ra phôi sứ Ceramill Zolid. Lịch sử từ năm 1936, cách sản xuất phôi zirconia và ý nghĩa với người làm răng sứ.",
    cover: "hq",
    body: `
Khi phòng khám giới thiệu răng sứ Ceramill, tên hãng in trên phôi sứ là **Amann Girrbach**. Đây là công ty chuyên vật liệu và thiết bị cho labo nha khoa, có mặt tại hơn 90 quốc gia theo [thông tin của hãng](${ABOUT}).

## Amann Girrbach có từ khi nào?

Tên hãng ghép từ hai công ty:

- **1936:** Herbert Girrbach lập công ty nha khoa Girrbach Dental tại Pforzheim, Đức.
- **1973:** Dietmar Amann lập công ty Amann Dental.
- **2004:** hai công ty sáp nhập thành Amann Girrbach.

Vì vậy, "hơn 90 năm" là tuổi nghề của hãng trong ngành nha khoa. Răng sứ zirconia ra đời muộn hơn nhiều: dòng phôi Zolid được giới thiệu [năm 2012](https://www.dental-tribune.com/news/zolid-zirconia-turns-10-remains-as-successful-as-ever/).

## Ceramill và Zolid khác nhau thế nào?

Hai tên này hay bị dùng lẫn:

- **Ceramill** là tên hệ thống của hãng cho labo: phần mềm thiết kế, máy phay, lò thiêu kết và vật liệu.
- **Zolid** là tên dòng phôi zirconia dùng trong hệ thống đó. Răng sứ của bạn được phay ra từ phôi này.

Khi nói "răng sứ Ceramill", phòng khám thường muốn nói răng sứ làm từ phôi Ceramill Zolid. Xem thêm: [răng sứ Ceramill là gì](/bai-viet/rang-su-ceramill-la-gi).

## Răng sứ Ceramill là của nước nào?

Bạn có thể gặp cách gọi "răng sứ Đức", vì công ty Girrbach khởi đầu tại Đức. Hiện nay phôi Zolid được sản xuất tại nhà máy của hãng ở châu Âu. Còn chiếc răng sứ hoàn chỉnh thì do labo tại Việt Nam chế tác từ phôi đó, theo dấu răng của bạn.

Nói cách khác, một chiếc răng sứ tốt cần cả hai: phôi đúng nguồn gốc và labo làm đúng kỹ thuật.

{{material|Phôi Zolid HT+ White trước khi phay}}

## Phôi zirconia được kiểm tra ra sao?

Theo hãng, từng phôi được kiểm tra riêng và có hệ số co riêng. Chi tiết này quan trọng vì zirconia co lại khi nung. Labo nhập đúng hệ số thì răng sứ sau nung mới khít với cùi răng.

Mỗi phôi in tên dòng sản phẩm và dấu CE. Bạn không nhìn thấy phôi khi đến phòng khám, nên mã tra cứu trên thẻ là cách để biết răng của mình làm từ phôi nào. Cách làm có trong bài [kiểm tra răng sứ Ceramill chính hãng](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang).

## Điều này có ích gì cho bạn?

Tên hãng không tự làm nên một chiếc răng đẹp. Giá trị của nó nằm ở chỗ thông số vật liệu được công bố rõ và truy lại được. Nhờ vậy bác sĩ chọn đúng dòng phôi cho từng vị trí, thay vì chỉ nói chung là "sứ zirconia". Bạn có thể xem bảng thông số ở bài [so sánh 7 dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Nguồn tham khảo

- [Amann Girrbach, trang giới thiệu công ty](${ABOUT})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Dental Tribune, 10 năm phôi Zolid](https://www.dental-tribune.com/news/zolid-zirconia-turns-10-remains-as-successful-as-ever/)
`,
  },
  {
    slug: "cham-soc-rang-boc-su-zirconia",
    title: "Chăm sóc răng bọc sứ zirconia để dùng được lâu",
    excerpt: "Răng sứ không sâu nhưng cùi răng bên trong vẫn có thể sâu. Cách chải răng, ăn uống, xử lý ê buốt và những dấu hiệu cần quay lại nha khoa sau khi bọc sứ.",
    cover: "casePreshades",
    body: `
Sứ zirconia không bị sâu. Nhưng cùi răng thật nằm bên trong và phần nướu ôm quanh chân răng thì vẫn cần chăm sóc mỗi ngày. Phần lớn việc giữ răng sứ bền nằm ở thói quen của bạn.

## Vài tuần đầu sau khi gắn răng

Răng có thể ê nhẹ với đồ nóng, lạnh trong vài tuần đầu. Nướu quanh răng có thể hơi đau trong vài ngày. [Cleveland Clinic](${CLINIC}) xem đây là phản ứng thường gặp.

Hãy gọi phòng khám sớm nếu:

- Cảm giác cộm khi cắn không hết sau vài ngày
- Đau tăng dần, đau tự nhiên hoặc đau về đêm
- Răng sứ lung lay

Cộm thường chỉ cần chỉnh lại khớp cắn. Để lâu, răng đối diện và khớp hàm phải chịu lực sai.

## Mỗi ngày: chải răng và làm sạch kẽ

- Chải răng ít nhất 2 lần một ngày với bàn chải lông mềm và kem có fluor.
- Nghiêng bàn chải về phía nướu, vì đường viền răng sứ là nơi mảng bám dễ đọng nhất.
- Dùng chỉ nha khoa mỗi ngày một lần. Rút chỉ sang ngang thay vì giật lên.
- Với cầu răng sứ, dùng chỉ có đầu cứng, bàn chải kẽ hoặc tăm nước để làm sạch dưới nhịp cầu.
- Chọn kem đánh răng ít hạt mài. Loại tẩy trắng mạnh có thể làm bề mặt sứ kém bóng.

## Ăn uống: tránh gì?

Zirconia chịu lực tốt, nhưng sứ nào cũng có thể mẻ nếu gặp lực mạnh và đột ngột. Nên tránh:

- Cắn đá lạnh, hạt cứng, xương, vỏ cua ghẹ
- Kẹo dẻo, kẹo dính kéo mạnh lên răng sứ
- Dùng răng mở nắp chai, xé bao bì, cắn chỉ

Cà phê, trà gần như không thấm vào sứ, nhưng vẫn làm ố răng thật bên cạnh. Lâu dần màu hai bên sẽ lệch nhau.

## Nếu bạn hay nghiến răng

Nghiến răng khi ngủ tạo lực lớn và lặp lại. Hãy nói với bác sĩ trước khi làm răng sứ, vì điều này ảnh hưởng đến dòng phôi được chọn. Sau khi gắn, bạn có thể cần **máng chống nghiến** đeo ban đêm.

## Răng sứ có làm mòn răng đối diện không?

Đây là lo lắng hợp lý, vì zirconia rất cứng. Một [tổng quan các nghiên cứu trên người](${pubmed(33616572)}) năm 2021 cho thấy độ mòn răng thật đối diện zirconia nằm trong mức chấp nhận được. Bề mặt được **đánh bóng kỹ** gây mòn ít hơn.

Vì vậy, sau mỗi lần mài chỉnh răng sứ tại ghế, bạn có thể hỏi bác sĩ xem bề mặt đã được đánh bóng lại chưa.

{{caseBion|Phục hình toàn hàm từ phôi Zolid Bion}}

## Khi nào cần đi khám?

Khám định kỳ khoảng 6 tháng một lần. Đi sớm hơn nếu có một trong các dấu hiệu:

- Hôi miệng hoặc có vị lạ quanh răng sứ
- Nướu sưng, chảy máu khi chải răng
- Thấy khe hở hoặc thức ăn hay mắc ở viền răng
- Răng sứ mẻ, nứt, có cạnh sắc

## Răng bọc sứ dùng được bao lâu?

Cleveland Clinic đưa ra con số trung bình 5 đến 15 năm cho mão răng nói chung, và có trường hợp lâu hơn nhiều khi chăm sóc tốt. Không ai có thể hứa chắc một con số cho riêng bạn. Khớp cắn, tình trạng cùi răng và thói quen vệ sinh đều ảnh hưởng.

Hãy giữ thẻ có mã răng sứ. Khi cần bảo hành hoặc làm lại, [mã này](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) cho biết răng làm từ phôi nào và labo nào chế tác.

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
- [Tổng quan về độ mòn răng đối diện zirconia, Int J Prosthodont 2021](${pubmed(33616572)})
`,
  },
  {
    slug: "rang-su-ceramill-cho-rang-cua",
    title: "Răng sứ Ceramill cho răng cửa: Lunaris, Bion hay FX?",
    excerpt: "Răng cửa cần độ trong và chuyển màu tự nhiên. So sánh Zolid Lunaris, Zolid Bion và Zolid FX Multilayer theo độ trong, độ bền, màu sắc và từng tình huống.",
    cover: "caseLunaris",
    body: `
Răng cửa thật không có một màu. Phần cổ răng ấm và đục hơn, phần rìa cắn trong và hơi ánh xanh. Răng sứ trông "giả" thường vì thiếu đúng sự chuyển tiếp này.

Ceramill Zolid có ba dòng phôi nhiều lớp phù hợp cho vùng răng cửa. Bài này giúp bạn hiểu vì sao bác sĩ chọn dòng này mà không chọn dòng kia.

## So sánh nhanh

| Tiêu chí | Zolid Lunaris | Zolid Bion | Zolid FX Multilayer |
| Độ trong mờ | 46% | 45 đến 49%, tăng dần về rìa cắn | 49% |
| Độ bền uốn | 1.000 MPa | 1.100 MPa | 700 MPa |
| Màu | 16 màu VITA và BL0 đến BL4 | 16 màu VITA và BL0 đến BL4 | 16 màu VITA và màu tẩy trắng |
| Cầu răng | Cầu dài | Cầu dài | Tối đa 3 đơn vị |

Số liệu do [Amann Girrbach công bố](${MAKER}). Độ bền là giá trị trung bình khi uốn ba điểm theo ISO 6872.

## Zolid FX Multilayer: khi ưu tiên độ trong

Đây là dòng có độ trong cao nhất, hợp với răng cửa đơn lẻ mà cùi răng còn sáng màu. Đổi lại, độ bền thấp hơn hai dòng kia và chỉ dùng cho cầu ngắn.

Đánh đổi này là quy luật chung của zirconia: càng trong thì càng giảm độ bền. Một [tổng quan năm 2021](${pubmed(33581910)}) về zirconia thẩm mỹ cũng đi đến kết luận đó.

## Zolid Bion: khi muốn cả trong và bền

Bion ghép hai loại zirconia trong cùng một phôi. Rìa cắn trong hơn, thân và cổ răng chắc hơn. Dòng này thường được cân nhắc khi làm nhiều răng liền nhau, kéo từ răng cửa vào răng hàm nhỏ.

## Zolid Lunaris: khi màu sắc là ưu tiên

Lunaris là dòng mới, tập trung vào chuyển màu theo bảng VITA từ cổ đến rìa cắn. Nó phù hợp khi cần khớp màu với răng thật bên cạnh, hoặc khi bạn chọn tông trắng sáng từ BL0 đến BL4.

{{caseFx|Mão sứ từ phôi Zolid FX Multilayer}}

## Màu cùi răng quyết định nhiều hơn bạn nghĩ

Sứ càng trong thì màu bên dưới càng dễ lộ. Nếu răng đã chữa tuỷ và ngả xám, hoặc bên dưới có trụ kim loại, một phôi quá trong có thể làm răng bị tối màu. Khi đó bác sĩ có thể chọn dòng che màu tốt hơn, như Zolid ZI với độ trong 35%.

Vì vậy "trong nhất" không có nghĩa là "đẹp nhất" cho mọi người.

## Chọn màu trắng cỡ nào thì tự nhiên?

- Nếu chỉ làm một hoặc hai răng, hãy chọn theo màu răng bên cạnh.
- Nếu muốn trắng hơn, hãy tẩy trắng răng thật trước, đợi màu ổn định rồi mới lấy màu răng sứ.
- Nếu làm cả hàm trên, hãy xem màu dưới ánh sáng ban ngày, không chỉ dưới đèn ghế nha khoa.
- Yêu cầu thử răng trước khi gắn vĩnh viễn. Sau khi gắn, màu sứ không đổi được.

## Có bắt buộc phải bọc sứ?

Không. Bọc sứ cần mài một phần men răng và men răng không mọc lại. Nếu răng còn khoẻ, chỉ ngả màu hoặc lệch nhẹ, hãy hỏi bác sĩ về tẩy trắng, niềng răng hoặc dán sứ trước.

## Câu hỏi nên mang đến phòng khám

- Răng của tôi sẽ dùng dòng Zolid nào, vì sao?
- Cùi răng của tôi có cần dòng che màu không?
- Tôi có được thử răng trước khi gắn không?
- Tôi có nhận thẻ và mã để [tra cứu nguồn gốc](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) không?

Xem đủ cả bảy dòng ở bài [so sánh các dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Nguồn tham khảo

- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Tổng quan về độ bền và độ trong của zirconia, Dental Materials 2021](${pubmed(33581910)})
`,
  },
  {
    slug: "cach-kiem-tra-rang-su-ceramill-chinh-hang",
    title: "Cách kiểm tra răng sứ Ceramill chính hãng bằng mã",
    excerpt: "Hướng dẫn tra cứu răng sứ Ceramill bằng mã trên thẻ hoặc QR: xem dòng phôi, labo chế tác, thời hạn bảo hành và việc cần làm khi không tìm thấy mã.",
    cover: "material",
    body: `
Nhìn bằng mắt thường, gần như không ai phân biệt được răng sứ làm từ phôi nào. Sau khi phay, nung và đánh bóng, tên hãng trên phôi không còn nữa. Cách chắc chắn hơn là tra **mã đi kèm răng sứ**.

## Tra cứu trong 3 bước

- **Tìm mã trên thẻ.** Mã gồm 2 chữ cái và 8 chữ số. Răng sứ Ceramill bắt đầu bằng CE.
- **Nhập mã** vào [ô tra cứu ở trang chủ](/#tra-cuu), hoặc quét mã QR trên thẻ bằng camera điện thoại.
- **Đối chiếu kết quả** với những gì phòng khám đã tư vấn.

Bạn không cần tạo tài khoản và không mất phí.

## Kết quả cho biết điều gì?

- Dòng phôi, ví dụ Zolid Lunaris hay Zolid Bion
- Nguồn gốc xuất xứ của phôi
- Labo đã chế tác răng sứ
- Thời hạn bảo hành do labo cung cấp

Hãy so tên dòng phôi trên kết quả với tên ghi trong phiếu điều trị. Mỗi dòng có độ bền và độ trong khác nhau, xem bảng ở bài [các dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

{{white|Phôi Zolid HT+ White còn nguyên tên dòng sản phẩm}}

## Nếu không tìm thấy mã

Hãy kiểm tra theo thứ tự:

- Bạn có nhập nhầm số 0 với chữ O, số 1 với chữ I không?
- Thẻ có đúng là thẻ của răng này không, nếu bạn từng làm nhiều răng?
- Liên hệ phòng khám đã gắn răng để đối chiếu mã.

**Lưu ý:** hệ thống này chỉ có thông tin của răng sứ được labo đăng ký mã. Răng không có mã chưa chắc là hàng giả, vì phôi có thể được cung cấp qua kênh khác. Trong trường hợp đó, hãy hỏi phòng khám giấy tờ phôi từ labo.

## Nên hỏi gì trước khi làm răng?

Kiểm tra trước luôn dễ hơn kiểm tra sau. Trước khi đồng ý điều trị, bạn nên:

- Yêu cầu ghi rõ **tên dòng phôi** vào phiếu điều trị, không chỉ ghi "sứ zirconia" hay "sứ Ceramill".
- Hỏi labo nào chế tác.
- Hỏi ngày nào nhận thẻ và mã.
- Xin điều khoản bảo hành bằng văn bản: thời hạn, trường hợp được và không được bảo hành.

## Dấu hiệu nên hỏi kỹ hơn

- Giá thấp bất thường so với các nơi khác trong khu vực
- Phòng khám không nói được tên dòng phôi
- Hẹn đưa thẻ sau nhiều lần mà không đưa
- Cam kết "bảo hành trọn đời" nhưng không có văn bản

Những điều này không chứng minh là hàng giả, nhưng là lý do chính đáng để hỏi thêm. Cách đọc báo giá có ở bài [răng sứ Ceramill giá bao nhiêu](/bai-viet/rang-su-ceramill-gia-bao-nhieu).

## Giữ thẻ ở đâu cho khỏi mất?

Chụp ảnh thẻ, lưu vào điện thoại và gửi cho một người thân. Nếu lỡ mất thẻ, phòng khám đã gắn răng có thể cung cấp lại mã cho bạn.
`,
  },
  {
    slug: "rang-su-ceramill-gia-bao-nhieu",
    title: "Răng sứ Ceramill giá bao nhiêu? Cách đọc báo giá",
    excerpt: "Giá răng sứ Ceramill khác nhau theo dòng phôi, labo và phòng khám. Những khoản thường có trong báo giá, chi phí hay bị bỏ sót và câu hỏi nên hỏi trước.",
    cover: "caseFx",
    body: `
Không có một mức giá chung cho răng sứ Ceramill tại Việt Nam. Hãng làm ra phôi, labo chế tác, còn **phòng khám là nơi quyết định giá** cho bạn.

Để có mốc tham khảo, [một bài viết của Pharmacity](https://www.pharmacity.vn/rang-su-zolid-giai-phap-hoan-hao-cho-nu-cuoi-tu-tin.htm) nêu mức khoảng 7,5 đến 8 triệu đồng cho mỗi răng sứ Zolid, tuỳ cơ sở. Chúng tôi xem bài này vào tháng 12/2026. Giá thực tế ở phòng khám bạn chọn có thể thấp hoặc cao hơn.

## Vì sao cùng là Ceramill mà giá khác nhau?

- **Dòng phôi.** Phôi nhiều lớp như Zolid Lunaris, Bion hay FX Multilayer khác với phôi trắng Zolid HT+ White. Xem [bảng so sánh 7 dòng](/bai-viet/cac-dong-rang-su-ceramill-zolid).
- **Tay nghề labo.** Răng cửa cần kỹ thuật viên nhuộm và hoàn thiện riêng, tốn thời gian hơn răng hàm.
- **Bác sĩ và thiết bị.** Mài răng, lấy dấu, thử và chỉnh khớp cắn quyết định răng có khít hay không.
- **Bảo hành.** Thời hạn và điều kiện mỗi nơi một khác.

## Những khoản hay bị bỏ sót

Giá quảng cáo thường chỉ là giá một chiếc răng sứ. Hãy hỏi xem đã gồm các khoản sau chưa:

| Khoản | Khi nào phát sinh |
| Khám, chụp phim | Trước khi lên kế hoạch điều trị |
| Chữa tuỷ | Khi răng viêm tuỷ hoặc sâu lớn |
| Đắp lại cùi răng, chốt | Khi răng vỡ nhiều, không đủ cùi |
| Răng tạm | Trong thời gian chờ labo làm răng |
| Điều trị nướu | Khi nướu viêm, phải ổn định trước |
| Tái khám, chỉnh khớp cắn | Sau khi gắn răng |

Hãy xin **tổng chi phí cho cả kế hoạch điều trị**, không chỉ đơn giá một răng.

## Cầu răng được tính thế nào?

Cầu răng tính theo số đơn vị. Ví dụ bạn mất một răng và dùng hai răng bên cạnh làm trụ, cầu đó gồm 3 đơn vị, nên chi phí tính trên 3 răng.

## Giá rất rẻ có đáng lo không?

Giá thấp không chứng minh điều gì, nhưng bạn nên hỏi thêm. Hãy yêu cầu ghi rõ tên dòng Zolid trong phiếu điều trị và nhận mã để [kiểm tra nguồn gốc](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang). Phòng khám dùng đúng phôi sẽ không ngại việc này.

## Có cần chọn dòng đắt nhất?

Không. Răng hàm chịu lực nhiều và ít lộ khi cười, nên phôi bền và đơn giản có thể là lựa chọn hợp lý. Răng cửa thì đáng đầu tư hơn vào phôi nhiều lớp và phần hoàn thiện. Chọn đúng vị trí thường tiết kiệm hơn chọn loại đắt cho tất cả.

{{preshades|Phôi Zolid HT+ Preshades, nhuộm màu sẵn theo bảng VITA}}

## 6 câu nên hỏi trước khi ký

- Răng của tôi dùng dòng Zolid nào?
- Labo nào chế tác?
- Tổng chi phí là bao nhiêu, gồm những gì?
- Nếu phải chữa tuỷ giữa chừng thì tính thêm thế nào?
- Bảo hành bao lâu, trường hợp nào không được bảo hành?
- Khi nào tôi nhận thẻ và mã tra cứu?

Chưa chắc có nên chọn Ceramill? Đọc [ưu điểm và giới hạn của răng sứ Ceramill](/bai-viet/rang-su-ceramill-co-tot-khong).
`,
  },
  {
    slug: "rang-su-ceramill-co-tot-khong",
    title: "Răng sứ Ceramill có tốt không? Ưu điểm và giới hạn",
    excerpt: "Đánh giá răng sứ Ceramill Zolid qua thông số của hãng và nghiên cứu độc lập: độ bền, thẩm mỹ, viền nướu, độ mòn răng đối diện và khi nào không nên chọn.",
    cover: "caseBion",
    body: `
Ceramill Zolid là phôi zirconia có thông số được công bố rõ và nhiều lựa chọn cho từng vị trí răng. Nhưng "tốt" còn tuỳ vào răng của bạn, dòng phôi và tay nghề người làm. Bài này nêu cả hai mặt.

## Ưu điểm

### Độ bền cao

Hãng công bố độ bền uốn từ 700 đến 1.200 MPa tuỳ dòng, [đo theo ISO 6872](${MAKER}). Nghiên cứu độc lập [năm 2018](${pubmed(29807742)}) trên nhiều loại zirconia trong cũng thấy cơ tính tốt hơn sứ lithium disilicate, loại sứ thuỷ tinh hay dùng cho răng cửa.

### Ít mẻ hơn sứ đắp lớp

Răng zirconia nguyên khối được phay từ một khối duy nhất. [Phân tích gộp năm 2023](${pubmed(37626273)}) cho thấy loại này ít mẻ sứ và ít biến chứng hơn zirconia có đắp thêm lớp sứ bên ngoài.

### Không có sườn kim loại

Răng sứ kim loại có thể lộ viền sẫm ở cổ răng khi nướu tụt. Zirconia là sứ toàn phần nên không có lớp kim loại để lộ. Nếu nướu tụt, bạn vẫn có thể thấy chân răng thật, nhưng đó không phải viền kim loại.

### Nhiều dòng cho nhiều vị trí

Từ phôi rất trong cho răng cửa đến phôi che màu cho răng đã chữa tuỷ. Xem [bảng so sánh 7 dòng](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Giới hạn cần biết

### Vẫn kém trong hơn sứ thuỷ tinh

Các nghiên cứu, gồm cả bài năm 2018 ở trên, cho thấy zirconia trong vẫn chưa đạt độ trong của lithium disilicate. Với một răng cửa đơn lẻ đòi hỏi rất cao, bác sĩ có thể đề nghị loại sứ khác.

### Càng trong thì càng giảm bền

Trong cùng dòng Zolid, phôi FX Multilayer trong nhất nhưng có độ bền 700 MPa và chỉ dùng cho cầu tối đa 3 đơn vị. Không có phôi nào đứng đầu ở mọi tiêu chí.

### Phải mài răng

Bọc sứ cần lấy đi một phần men răng, và việc này không hoàn lại được. Đây là giới hạn của bọc răng sứ nói chung, không riêng Ceramill.

### Phụ thuộc bề mặt hoàn thiện

Zirconia được đánh bóng kỹ gây mòn răng đối diện ở [mức chấp nhận được](${pubmed(33616572)}). Nếu mài chỉnh mà không đánh bóng lại, bề mặt nhám có thể gây mòn nhiều hơn.

{{caseDrs|Mão sứ từ phôi Zolid DRS}}

## Ai phù hợp?

- Răng vỡ lớn, đã chữa tuỷ hoặc miếng trám quá lớn
- Răng hàm chịu lực nhai mạnh
- Mất một hoặc vài răng, cần làm cầu
- Muốn thay răng sứ kim loại cũ

## Ai nên cân nhắc thêm?

- Răng còn khoẻ, chỉ muốn trắng hơn: hỏi về tẩy trắng trước
- Nướu đang viêm: cần điều trị ổn định trước khi lấy dấu
- Nghiến răng nặng: cần chọn dòng bền và đeo máng ban đêm
- Người trẻ, buồng tuỷ còn lớn: cần bác sĩ đánh giá kỹ trước khi mài

## Dùng được bao lâu?

[Cleveland Clinic](${CLINIC}) nêu trung bình 5 đến 15 năm cho mão răng nói chung, và có thể lâu hơn nếu chăm sóc tốt. Hãy thận trọng với lời hứa "vĩnh viễn". Việc [chăm sóc răng bọc sứ](/bai-viet/cham-soc-rang-boc-su-zirconia) hằng ngày ảnh hưởng rất nhiều.

## Kết luận

Ceramill Zolid là lựa chọn đáng tin về vật liệu, nhất là khi bạn cần độ bền. Kết quả cuối cùng vẫn do ba yếu tố: chọn đúng dòng phôi, labo làm khít và bác sĩ xử lý khớp cắn tốt. Hãy hỏi rõ tên dòng phôi và [kiểm tra mã](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) sau khi gắn.

## Nguồn tham khảo

- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [So sánh độ bền và độ trong của các loại zirconia, J Prosthet Dent 2018](${pubmed(29807742)})
- [Phân tích gộp zirconia nguyên khối và đắp sứ, Clin Oral Investig 2023](${pubmed(37626273)})
- [Tổng quan về độ mòn răng đối diện, Int J Prosthodont 2021](${pubmed(33616572)})
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "cac-dong-rang-su-ceramill-zolid",
    title: "So sánh 7 dòng răng sứ Ceramill Zolid: chọn loại nào?",
    excerpt: "Bảng so sánh Zolid Lunaris, Bion, FX Multilayer, HT+ Preshades, HT+ White, DRS và ZI: độ bền MPa, độ trong mờ, màu sắc và vị trí răng phù hợp.",
    cover: "og",
    body: `
Khi phòng khám báo giá "răng sứ Ceramill", hãy hỏi thêm: **dòng Zolid nào?** Cùng một thương hiệu nhưng có bảy dòng phôi, độ bền chênh nhau từ 700 đến 1.200 MPa.

## Bảng so sánh các dòng Ceramill Zolid

| Dòng phôi | Độ bền uốn | Độ trong mờ | Màu | Cầu răng |
| Zolid Lunaris | 1.000 MPa | 46% | 16 màu VITA, BL0 đến BL4 | Cầu dài |
| Zolid Bion | 1.100 MPa | 45 đến 49% | 16 màu VITA, BL0 đến BL4 | Cầu dài |
| Zolid FX Multilayer | 700 MPa | 49% | 16 màu VITA, màu tẩy trắng | Đến 3 đơn vị |
| Zolid HT+ Preshades | 1.000 MPa | 45% | 16 màu VITA, màu tẩy trắng | Cầu dài |
| Zolid HT+ White | 1.100 MPa | 45% | Trắng, nhuộm theo ca | Cầu dài |
| Zolid DRS | 1.100 MPa | 45% | 16 màu VITA, BL1 và BL3 | Đến 3 đơn vị |
| Zolid ZI | 1.200 MPa | 35% | Trắng, nhuộm theo ca | Cầu dài |

Số liệu do [Amann Girrbach công bố](${MAKER}), độ bền đo bằng phép uốn ba điểm theo ISO 6872.

## Đọc bảng này thế nào?

- **Độ bền uốn (MPa):** lực vật liệu chịu được trước khi gãy trong phòng thí nghiệm. Số cao có lợi cho răng hàm và cầu dài.
- **Độ trong mờ (%):** ánh sáng đi qua sứ nhiều hay ít. Số cao trông giống men răng hơn, nhưng che màu bên dưới kém hơn.
- **Màu:** VITA là bảng màu răng chuẩn, từ A1 đến D4. BL là nhóm trắng sáng hơn răng tự nhiên.

Hai chỉ số đầu thường kéo ngược nhau. Vì vậy không có dòng nào tốt nhất cho mọi răng.

## Ba dòng thiên về thẩm mỹ

**Zolid Lunaris** chuyển màu từ cổ răng đến rìa cắn theo bảng VITA. **Zolid Bion** tăng dần độ trong về phía rìa cắn và vẫn giữ độ bền 1.100 MPa. **Zolid FX Multilayer** có độ trong cao nhất, dành cho vùng răng cửa.

So sánh chi tiết hơn ở bài [chọn răng sứ Ceramill cho răng cửa](/bai-viet/rang-su-ceramill-cho-rang-cua).

{{bion|Phôi Zolid Bion}}

## Hai dòng đa dụng

**Zolid HT+ Preshades** đã nhuộm màu sẵn, nên màu giữa các răng dễ đồng đều. **Zolid HT+ White** là phôi trắng để kỹ thuật viên nhuộm riêng cho từng người. Cả hai dùng được từ răng đơn lẻ đến cầu dài.

## Zolid DRS: răng sứ làm nhanh

Phôi này dành cho lò thiêu kết tốc độ cao, rút bước nung xuống khoảng 20 phút. Nhờ đó mão sứ hoặc cầu ngắn có thể hoàn tất trong ngày, nếu phòng khám và labo có đủ thiết bị. Bước nung nhanh không thay cho việc thử răng và chỉnh khớp cắn.

## Zolid ZI: che màu và chịu lực

ZI bền nhất nhưng ít trong nhất. Đó lại là ưu điểm khi cần che cùi răng sẫm màu hoặc trụ kim loại. Dòng này hợp với phần sườn bên trong hoặc răng hàm phía sau.

## Gợi ý theo tình huống

| Tình huống | Dòng thường được cân nhắc |
| Một hoặc hai răng cửa, cùi răng sáng màu | FX Multilayer, Lunaris |
| Nhiều răng cửa liền nhau | Lunaris, Bion |
| Răng hàm | Bion, HT+ Preshades, HT+ White |
| Cầu răng dài | Bion, HT+ White, ZI |
| Cùi răng sẫm màu, trụ kim loại | ZI |
| Cần hoàn tất nhanh | DRS |

Đây là gợi ý để bạn trao đổi với bác sĩ. Khớp cắn, độ dày sứ cho phép và tình trạng cùi răng có thể dẫn đến lựa chọn khác.

## Làm sao biết răng mình là dòng nào?

Tên dòng phôi hiện ra khi bạn [tra mã trên thẻ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang). Nên yêu cầu ghi tên dòng vào phiếu điều trị ngay từ đầu.

## Nguồn tham khảo

- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Tổng quan về độ bền của zirconia trong, J Prosthodont Res 2026](${pubmed(40738693)})
`,
  },
  {
    slug: "rang-su-ceramill-la-gi",
    title: "Răng sứ Ceramill là gì? Nguồn gốc, phân loại, cách chọn",
    excerpt: "Răng sứ Ceramill là răng toàn sứ làm từ phôi zirconia Ceramill Zolid của hãng Amann Girrbach. Tìm hiểu nguồn gốc, các dòng, quy trình làm và cách chọn.",
    cover: "hero",
    body: `
**Răng sứ Ceramill** là răng toàn sứ được chế tác từ phôi zirconia **Ceramill Zolid** của hãng nha khoa châu Âu Amann Girrbach. Răng không có sườn kim loại, dùng để bọc răng hỏng, làm cầu răng hoặc phục hình trên implant.

Bài này trả lời những câu hỏi thường gặp nhất và dẫn đến bài chi tiết cho từng phần.

## Ceramill Zolid làm từ gì?

Phôi là một đĩa hoặc khối zirconia (zirconium dioxide) đã ép sẵn. Zirconia là loại gốm kỹ thuật rất cứng, được dùng trong nha khoa nhờ chịu lực tốt và có màu sáng.

Máy phay cắt chiếc răng ra từ phôi theo thiết kế trên máy tính. Sau khi nung, răng co lại về đúng kích thước và đạt độ cứng cuối cùng.

## Nguồn gốc của Ceramill

Amann Girrbach có gốc từ công ty Girrbach thành lập năm 1936. Dòng phôi Zolid được giới thiệu năm 2012 và sản xuất tại châu Âu. Labo tại Việt Nam dùng phôi này để làm răng cho từng bệnh nhân. Đọc thêm về [hãng Amann Girrbach](/bai-viet/hang-amann-girrbach).

## Có mấy loại răng sứ Ceramill?

Hiện có bảy dòng phôi, chia theo nhu cầu:

- **Thiên về thẩm mỹ:** Zolid Lunaris, Zolid Bion, Zolid FX Multilayer
- **Đa dụng:** Zolid HT+ Preshades, Zolid HT+ White
- **Làm nhanh:** Zolid DRS
- **Che màu, chịu lực:** Zolid ZI

Độ bền từ 700 đến 1.200 MPa, độ trong từ 35 đến 49% theo [công bố của hãng](${MAKER}). Xem [bảng so sánh đầy đủ](/bai-viet/cac-dong-rang-su-ceramill-zolid).

{{lunaris|Phôi Zolid Lunaris}}

## Khác gì răng sứ kim loại?

| Tiêu chí | Răng sứ Ceramill Zolid | Răng sứ kim loại |
| Cấu tạo | Zirconia toàn phần | Sườn kim loại phủ sứ |
| Ánh sáng | Đi qua một phần, gần với men răng | Bị kim loại chặn lại |
| Viền cổ răng | Không có kim loại để lộ | Có thể lộ viền sẫm khi nướu tụt |
| Mẻ sứ | Loại nguyên khối không có lớp sứ phủ để bong | Lớp sứ phủ có thể mẻ, lộ kim loại |

## Quy trình làm răng sứ

- **Khám và lên kế hoạch.** Bác sĩ chụp phim, kiểm tra tuỷ, nướu và khớp cắn.
- **Mài răng, lấy dấu.** Có thể lấy dấu bằng máy quét trong miệng. Bạn được gắn răng tạm.
- **Labo thiết kế và phay.** Răng được phay từ phôi, nung, nhuộm màu và đánh bóng.
- **Thử và gắn.** Bác sĩ kiểm tra độ khít, màu và khớp cắn trước khi gắn vĩnh viễn.
- **Nhận thẻ có mã.** Dùng để tra nguồn gốc và khi cần bảo hành.

Thường cần ít nhất hai buổi hẹn. Thời gian cụ thể tuỳ phòng khám, labo và tình trạng răng.

## Răng sứ Ceramill có tốt không?

Điểm mạnh là độ bền, thông số rõ ràng và nhiều dòng để chọn. Giới hạn là vẫn kém trong hơn sứ thuỷ tinh, và phải mài răng như mọi loại bọc sứ khác. Phân tích hai mặt ở bài [răng sứ Ceramill có tốt không](/bai-viet/rang-su-ceramill-co-tot-khong).

## Giá bao nhiêu?

Giá do từng phòng khám quyết định, tuỳ dòng phôi, labo và tình trạng răng. Trước khi so giá, hãy chắc rằng bạn đang so cùng một dòng Zolid và cùng phạm vi điều trị. Xem [cách đọc báo giá răng sứ Ceramill](/bai-viet/rang-su-ceramill-gia-bao-nhieu).

## Làm sao biết là hàng chính hãng?

Nhập mã trên thẻ vào [ô tra cứu](/#tra-cuu). Kết quả cho biết dòng phôi, labo chế tác và thời hạn bảo hành. Chi tiết ở bài [kiểm tra răng sứ Ceramill chính hãng](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang).

## Tóm lại, nên chọn thế nào?

- Răng cửa: ưu tiên độ trong và chuyển màu, xem [ba dòng cho răng cửa](/bai-viet/rang-su-ceramill-cho-rang-cua).
- Răng hàm và cầu dài: ưu tiên độ bền.
- Cùi răng sẫm màu: ưu tiên khả năng che màu.
- Mọi trường hợp: hỏi rõ tên dòng phôi, labo và nhận mã.

Sau khi gắn răng, hãy đọc [cách chăm sóc răng bọc sứ](/bai-viet/cham-soc-rang-boc-su-zirconia) để dùng được lâu.

## Nguồn tham khảo

- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Amann Girrbach, lịch sử công ty](${ABOUT})
- [Dental Tribune, 10 năm phôi Zolid](https://www.dental-tribune.com/news/zolid-zirconia-turns-10-remains-as-successful-as-ever/)
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
];
