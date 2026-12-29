import type { CeramillImage } from "./ceramill-landing";

/**
 * Starting articles for the Ceramill site, one per search intent, linked to each other. The marketing team edits them
 * afterwards in Admin › Thương hiệu › Bài viết. Facts checked on 2026-12-24:
 *  - product figures: amanngirrbach.com/en-gb/catalog/zirconia (three-point bending, ISO 6872, measured by the maker)
 *  - company history: amanngirrbach.com/en-gb/about-us; Zolid launch in 2012: dental-tribune.com
 *  - clinical statements: Cleveland Clinic and the PubMed reviews linked in each article
 * The factory is named only as Europe (châu Âu), at the brand's request. {{key|caption}} is replaced by a stored picture.
 * The second group (from "cau-rang-su-hay-implant" on, 2026-12-25) takes its subjects from what dental pages discuss on
 * Facebook; the facts come from the linked sources, never from the posts. Brands are not compared with each other:
 * advertising law restricts direct comparison with a competitor's product, so only kinds of material are.
 * Published in array order, the last one newest.
 */
export type CeramillArticle = { slug: string; title: string; excerpt: string; cover: CeramillImage; body: string };

const MAKER = "https://www.amanngirrbach.com/en-gb/catalog/zirconia/";
const ABOUT = "https://www.amanngirrbach.com/en-gb/about-us/";
const CLINIC = "https://my.clevelandclinic.org/health/treatments/10923-dental-crowns";
const VENEERS = "https://my.clevelandclinic.org/health/treatments/23522-dental-veneers";
const BRIDGES = "https://my.clevelandclinic.org/health/treatments/10921-dental-bridges";
const BREATH = "https://my.clevelandclinic.org/health/symptoms/17771-bad-breath-halitosis";
const BRUXISM = "https://my.clevelandclinic.org/health/diseases/10955-teeth-grinding-bruxism";
const ROOT_CANAL = "https://my.clevelandclinic.org/health/treatments/21759-root-canal";
const GUMS = "https://my.clevelandclinic.org/health/diseases/10950-gingivitis-and-periodontal-disease-gum-disease";
const IMPLANTS = "https://my.clevelandclinic.org/health/treatments/10903-dental-implants";
const NIDCR_DIABETES = "https://www.nidcr.nih.gov/health-info/diabetes";
const ADA_PREGNANCY = "https://www.ada.org/resources/ada-library/oral-health-topics/pregnancy";
const ADA_WHITENING = "https://www.ada.org/resources/ada-library/oral-health-topics/whitening";
const MRI = "https://www.radiologyinfo.org/en/info/safety-mr";
/** One product page per blank, e.g. `${ZOLID}zolid-bion/`. */
const ZOLID = "https://www.amanngirrbach.com/en-gb/material/zirconia/";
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
| [Zolid Lunaris](/bai-viet/rang-su-zolid-lunaris) | 1.000 MPa | 46% | 16 màu VITA, BL0 đến BL4 | Cầu dài |
| [Zolid Bion](/bai-viet/rang-su-zolid-bion) | 1.100 MPa | 45 đến 49% | 16 màu VITA, BL0 đến BL4 | Cầu dài |
| [Zolid FX Multilayer](/bai-viet/rang-su-zolid-fx-multilayer) | 700 MPa | 49% | 16 màu VITA, màu tẩy trắng | Đến 3 đơn vị |
| [Zolid HT+ Preshades](/bai-viet/rang-su-zolid-ht-preshades-va-white) | 1.000 MPa | 45% | 16 màu VITA, màu tẩy trắng | Cầu dài |
| [Zolid HT+ White](/bai-viet/rang-su-zolid-ht-preshades-va-white) | 1.100 MPa | 45% | Trắng, nhuộm theo ca | Cầu dài |
| [Zolid DRS](/bai-viet/rang-su-zolid-drs) | 1.100 MPa | 45% | 16 màu VITA, BL1 và BL3 | Đến 3 đơn vị |
| [Zolid ZI](/bai-viet/rang-su-zolid-zi) | 1.200 MPa | 35% | Trắng, nhuộm theo ca | Cầu dài |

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
  {
    slug: "cau-rang-su-hay-implant",
    title: "Mất một răng: nên làm cầu răng sứ hay cấy implant?",
    excerpt: "So sánh cầu răng sứ và implant khi mất một răng: phải mài răng không, thời gian, độ bền sau 10 năm theo nghiên cứu, cách vệ sinh và ai hợp với cách nào.",
    cover: "casePreshades",
    body: `
Khi mất một răng, hai cách phục hình cố định phổ biến là **cầu răng sứ** và **implant**. Cả hai đều cho răng cố định, không phải tháo ra lắp vào. Khác biệt lớn nhất nằm ở phần nâng đỡ bên dưới.

## Khác nhau ở điểm nào?

- **Cầu răng sứ** dựa vào hai răng bên cạnh. Bác sĩ mài hai răng này làm trụ rồi gắn một dải răng sứ liền nhau.
- **Implant** dựa vào một trụ đặt trong xương hàm. Mão sứ gắn lên trụ, không cần đến răng bên cạnh.

| Tiêu chí | Cầu răng sứ | Implant |
| Răng bên cạnh | Phải mài, không hoàn lại được | Thường không động đến |
| Phẫu thuật | Không | Có |
| Thời gian | Thường ngắn hơn | Thường kéo dài vài tháng |
| Vệ sinh | Phải làm sạch dưới nhịp cầu | Gần giống răng đơn lẻ |
| Phần mão bên trên | Có thể làm bằng zirconia | Có thể làm bằng zirconia |

## Cách nào dùng được lâu hơn?

Các nguồn không hoàn toàn giống nhau:

- Một [tổng quan năm 2007](${pubmed(17594374)}) ước tính sau 10 năm còn khoảng 89% cầu răng thông thường và 89% mão đơn trên implant. Hai con số gần như bằng nhau.
- [Cleveland Clinic](${BRIDGES}) nêu tuổi thọ cầu răng khoảng 5 đến 15 năm và cho rằng implant dùng được lâu hơn nhiều.

Điều chắc chắn hơn là kiểu cầu. Trong tổng quan trên, cầu **chỉ tựa vào một phía** còn khoảng 80% sau 10 năm, thấp hơn cầu tựa hai phía. Nếu được tư vấn kiểu cầu này, hãy hỏi kỹ lý do.

{{casePreshades|Cầu răng toàn hàm từ phôi Zolid HT+ Preshades}}

## Khi nào cầu răng hợp lý hơn?

- Hai răng bên cạnh đã vỡ, trám lớn hoặc đã bọc sứ, nên đằng nào cũng cần phục hình
- Bạn không muốn hoặc không thể phẫu thuật
- Bạn cần hoàn tất trong thời gian ngắn

## Khi nào nên nghĩ đến implant?

- Hai răng bên cạnh còn nguyên vẹn. Mài răng khoẻ để làm trụ là cái giá đáng cân nhắc.
- Xương hàm đủ, sức khoẻ cho phép tiểu phẫu
- Bạn chấp nhận thời gian điều trị dài hơn

Bệnh tiểu đường chưa kiểm soát, hút thuốc nhiều, thuốc loãng xương hoặc xạ trị vùng đầu cổ đều cần báo bác sĩ trước khi bàn đến implant.

## Cầu răng nên dùng dòng sứ nào?

Nhịp cầu càng dài, vật liệu càng phải bền. Trong các dòng Ceramill, Zolid FX Multilayer và Zolid DRS chỉ dùng cho cầu tối đa 3 đơn vị. Những dòng còn lại được hãng chỉ định cho cầu dài hơn. Xem [bảng so sánh các dòng Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Vệ sinh cầu răng thế nào?

Thức ăn dễ đọng dưới nhịp cầu, và trụ răng bên trong vẫn có thể sâu. Mỗi ngày hãy luồn chỉ nha khoa có đầu cứng dưới cầu, hoặc dùng bàn chải kẽ, tăm nước. Cách làm chi tiết ở bài [chăm sóc răng bọc sứ](/bai-viet/cham-soc-rang-boc-su-zirconia).

## Có thể để trống không làm gì?

Đôi khi có thể, ví dụ mất răng trong cùng. Với các vị trí khác, răng hai bên có thể nghiêng dần vào chỗ trống và răng đối diện có thể trồi ra. Để càng lâu, việc phục hình càng phức tạp. Hãy đi khám để được đánh giá thay vì tự quyết định.

## Nguồn tham khảo

- [Cleveland Clinic, Dental Bridges](${BRIDGES})
- [So sánh tỉ lệ tồn tại của cầu răng và implant, Clin Oral Implants Res 2007](${pubmed(17594374)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "boc-rang-su-bi-hoi-mieng",
    title: "Bọc răng sứ bị hôi miệng: nguyên nhân và cách xử lý",
    excerpt: "Răng sứ không tự gây mùi. Hôi miệng sau khi bọc sứ thường do mảng bám, viêm nướu, viền răng hở hoặc sâu bên trong. Cách tự kiểm tra và khi nào cần đi khám.",
    cover: "preshades",
    body: `
Bản thân sứ không có mùi. Nếu bạn thấy hôi miệng sau khi bọc răng, nguyên nhân thường nằm ở **vi khuẩn tích tụ quanh răng, ở nướu hoặc trên lưỡi**.

Theo một [tổng quan nghiên cứu](${pubmed(35212093)}), 80 đến 90% trường hợp hôi miệng bắt nguồn từ trong miệng. Ba yếu tố chính là lưỡi bám bẩn, bệnh nướu và vệ sinh răng miệng kém.

## Nguyên nhân liên quan đến răng sứ

- **Mảng bám ở viền răng.** Chỗ tiếp giáp giữa sứ và răng thật là nơi dễ sót lại khi chải.
- **Thức ăn mắc dưới nhịp cầu.** Cầu răng cần dụng cụ làm sạch riêng, bàn chải thường không tới được.
- **Viền răng không khít.** Khe hở giữ lại thức ăn và vi khuẩn.
- **Sâu răng bên trong.** Cùi răng thật vẫn có thể sâu dù mão sứ còn nguyên.
- **Xi măng gắn răng còn sót** dưới nướu, gây viêm kéo dài.
- **Viêm nướu có từ trước** mà chưa điều trị ổn định khi làm răng.

## Nguyên nhân không liên quan đến răng sứ

[Cleveland Clinic](${BREATH}) liệt kê thêm khô miệng, hút thuốc, sỏi amidan, nhiễm trùng mũi họng, trào ngược dạ dày, tiểu đường, bệnh gan hoặc thận. Vì vậy, răng sứ không phải lúc nào cũng là thủ phạm.

## Tự kiểm tra tại nhà

- Luồn chỉ nha khoa quanh từng răng rồi ngửi. Nếu chỉ một vị trí có mùi, vấn đề có thể nằm ở đúng răng đó.
- Quan sát nướu quanh răng sứ: có đỏ, sưng hay chảy máu không?
- Để ý thức ăn có hay mắc ở cùng một kẽ răng không.
- Nhìn mặt lưng của lưỡi: có lớp màu trắng hoặc vàng không?

Kết quả này chỉ giúp bạn mô tả rõ hơn cho bác sĩ, không thay cho việc khám.

{{white|Phôi Zolid HT+ White}}

## Cách xử lý

- Chải răng 2 lần một ngày, chú ý đường viền nướu.
- Dùng chỉ nha khoa hoặc bàn chải kẽ mỗi ngày.
- Cạo lưỡi nhẹ nhàng từ trong ra ngoài.
- Uống đủ nước, hạn chế thuốc lá.
- Lấy cao răng định kỳ.

Nước súc miệng chỉ che mùi tạm thời nếu nguyên nhân vẫn còn. Đừng dùng nó để trì hoãn việc đi khám.

## Khi nào phải quay lại nha khoa?

- Mùi kéo dài dù đã vệ sinh kỹ
- Mùi hoặc vị lạ xuất phát từ đúng một răng
- Nướu chảy máu, sưng, có mủ
- Răng sứ lung lay hoặc thấy khe hở

Bác sĩ sẽ kiểm tra độ khít, tình trạng nướu và chụp phim khi cần. Nếu viền hở hoặc có sâu bên trong, thường phải tháo mão cũ, điều trị rồi làm lại.

## Răng zirconia có ít hôi miệng hơn không?

Không nên kỳ vọng vật liệu tự giải quyết việc này. Bề mặt đánh bóng tốt giúp dễ làm sạch hơn, nhưng **độ khít và thói quen vệ sinh** quan trọng hơn tên loại sứ.

## Phòng ngừa ngay từ đầu

- Điều trị viêm nướu ổn định trước khi lấy dấu răng.
- Thử răng kỹ trước khi gắn vĩnh viễn. Hỏi bác sĩ về độ khít ở viền.
- Hỏi cách làm sạch cho đúng loại phục hình của bạn.
- Giữ thẻ có [mã răng sứ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) để dùng khi cần bảo hành.

Đọc thêm: [chăm sóc răng bọc sứ để dùng được lâu](/bai-viet/cham-soc-rang-boc-su-zirconia).

## Nguồn tham khảo

- [Tổng quan về nguyên nhân hôi miệng, Oral Diseases 2023](${pubmed(35212093)})
- [Cleveland Clinic, Bad Breath (Halitosis)](${BREATH})
`,
  },
  {
    slug: "den-vien-nuou-khi-boc-rang-su",
    title: "Đen viền nướu khi bọc răng sứ: vì sao và xử lý thế nào?",
    excerpt: "Viền đen ở chân răng sứ có thể do sườn kim loại lộ ra, chân răng sẫm màu hoặc cao răng. Cách phân biệt, hướng xử lý và cách phòng tránh khi làm răng mới.",
    cover: "zi",
    body: `
Viền sẫm ở chân răng sứ là chuyện hay gặp, nhất là với răng sứ kim loại đã dùng nhiều năm. Nhưng không phải viền đen nào cũng do kim loại, và cách xử lý tuỳ vào nguyên nhân.

## Bốn nguyên nhân thường gặp

### Sườn kim loại lộ ra

Răng sứ kim loại có lớp sườn kim loại nằm dưới lớp sứ. Khi nướu tụt xuống, phần viền kim loại vốn được che nay lộ ra thành một đường xám hoặc đen.

### Chân răng thật sẫm màu

Răng đã chữa tuỷ thường ngả màu theo thời gian. Khi nướu tụt, chân răng sẫm lộ ra. Trường hợp này **có thể gặp cả với răng toàn sứ**.

### Cao răng hoặc sâu ở viền

Cao răng dưới nướu có màu nâu đen. Lỗ sâu ở chỗ tiếp giáp cũng có màu sẫm. Đây là nhóm cần khám sớm.

### Màu nướu tự nhiên

Một số người có sắc tố nướu sẫm bẩm sinh, hoặc nướu sẫm hơn do hút thuốc. Nướu mỏng cũng để lộ màu bên dưới nhiều hơn.

## Phân biệt thế nào?

| Dấu hiệu | Có thể là |
| Đường xám đều, răng sứ kim loại cũ | Viền kim loại lộ |
| Vùng nâu ở một răng đã chữa tuỷ | Chân răng đổi màu |
| Mảng nâu đen, sần, nướu dễ chảy máu | Cao răng |
| Chấm hoặc hố đen, có thể ê | Sâu răng ở viền |
| Sẫm đều nhiều răng, kể cả răng thật | Sắc tố nướu |

Bảng này chỉ để tham khảo. Bác sĩ cần khám và có thể chụp phim để kết luận.

## Vì sao nướu bị tụt?

- Viêm nướu, viêm nha chu
- Chải răng quá mạnh, bàn chải cứng
- Nướu mỏng sẵn
- Viền răng sứ đặt sâu dưới nướu, hoặc bờ răng dư gây kích thích

Một [tổng quan năm 2021](${pubmed(33210761)}) ghi nhận viền phục hình nằm dưới nướu đi kèm với nướu viêm và chảy máu nhiều hơn. Vị trí đặt viền răng vì thế nên được bàn kỹ, nhất là ở răng cửa.

## Xử lý ra sao?

- **Do cao răng:** làm sạch tại nha khoa.
- **Do sâu răng:** thường phải tháo mão, điều trị rồi làm lại.
- **Do viền kim loại lộ:** nếu nướu khoẻ và bạn không ngại về thẩm mỹ, có thể theo dõi. Nếu muốn khắc phục, cách thường dùng là thay mão mới.
- **Do nướu tụt:** điều trị nguyên nhân trước. Một số trường hợp có thể ghép nướu.

Đừng tự mài, cạo hoặc dùng chất tẩy lên vùng này.

{{zi|Phôi Zolid ZI, độ trong 35%, dùng khi cần che màu}}

## Răng toàn sứ zirconia có bị đen viền không?

Zirconia không có sườn kim loại nên **không có viền kim loại để lộ ra**. Tuy vậy, nếu nướu tụt và chân răng thật sẫm màu, bạn vẫn có thể thấy vùng tối. Lời quảng cáo "không bao giờ đen viền nướu" vì thế chưa đầy đủ.

Với cùi răng sẫm màu, bác sĩ có thể chọn dòng phôi che màu tốt hơn. Trong các dòng Ceramill, Zolid ZI có độ trong thấp nhất nên che màu tốt nhất. Xem [so sánh 7 dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Phòng tránh khi làm răng mới

- Điều trị nướu ổn định trước khi lấy dấu.
- Hỏi bác sĩ viền răng sẽ đặt ở đâu so với nướu.
- Báo trước nếu răng đã chữa tuỷ hoặc đổi màu.
- Chải răng nhẹ bằng bàn chải lông mềm.
- Khám định kỳ để phát hiện tụt nướu sớm.

Đang cân nhắc thay răng sứ kim loại cũ? Đọc [ưu điểm và giới hạn của răng sứ Ceramill](/bai-viet/rang-su-ceramill-co-tot-khong).

## Nguồn tham khảo

- [Phục hình cố định và mô nha chu, J Prosthodont 2021](${pubmed(33210761)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "rang-boc-su-bi-e-buot",
    title: "Răng bọc sứ bị ê buốt: bao lâu thì hết, khi nào đáng lo?",
    excerpt: "Ê nhẹ vài tuần đầu sau khi bọc răng sứ là thường gặp. Phân biệt ê buốt bình thường với cộm khớp cắn, viêm tuỷ, viền hở và những dấu hiệu cần đi khám ngay.",
    cover: "drs",
    body: `
Ê nhẹ khi ăn nóng, lạnh trong **vài tuần đầu** sau khi bọc răng sứ là chuyện thường gặp, theo [Cleveland Clinic](${CLINIC}). Điều quan trọng là xu hướng: ê giảm dần thì yên tâm hơn, còn tăng dần thì cần đi khám.

## Vì sao răng bị ê?

Để bọc sứ, bác sĩ phải mài đi lớp ngoài của răng. Phần ngà bên dưới nhạy cảm hơn men. Quá trình mài, lấy dấu và gắn răng cũng có thể kích thích tuỷ trong một thời gian.

Răng đã lấy tuỷ thường không còn ê với nóng, lạnh. Nếu răng này vẫn đau, nguyên nhân có thể nằm ở nướu, khớp cắn, chân răng hoặc răng bên cạnh.

## Bình thường hay đáng lo?

| Biểu hiện | Gợi ý |
| Ê thoáng qua khi uống lạnh, giảm dần | Thường gặp, theo dõi |
| Đau nhói khi cắn xuống | Có thể cộm khớp cắn, cần chỉnh |
| Ê kéo dài nhiều phút sau khi hết lạnh | Tuỷ có thể bị viêm |
| Đau tự nhiên, đau về đêm | Cần khám sớm |
| Đang ổn, vài tháng sau mới ê lại | Có thể sâu, hở viền hoặc nứt |
| Sưng, sốt, có mủ | Đi khám ngay |

## Cộm khớp cắn: lỗi dễ sửa

Nếu răng sứ cao hơn một chút, nó sẽ chạm trước khi bạn cắn lại. Răng đó phải chịu lực liên tục và đau khi nhai. Việc chỉnh thường nhanh, làm tại ghế. Sau khi mài chỉnh, răng cần được đánh bóng lại để không làm mòn răng đối diện.

Đừng cố chịu cho quen. Để lâu có thể đau thêm răng đối diện và mỏi hàm.

## Bọc răng sứ có phải lấy tuỷ không?

**Không phải lúc nào cũng cần.** Răng sống, tuỷ khoẻ vẫn có thể bọc sứ mà giữ tuỷ. Bác sĩ thường chỉ định chữa tuỷ khi tuỷ đã viêm, răng sâu sát tuỷ hoặc vỡ lớn.

Nếu được đề nghị lấy tuỷ hàng loạt răng khoẻ chỉ để "khỏi ê" hoặc để nắn răng cho đều, hãy hỏi kỹ lý do và cân nhắc thêm ý kiến thứ hai.

Mài răng sống cũng có rủi ro: một phần răng có thể cần chữa tuỷ về sau. Bạn nên được giải thích điều này trước khi ký đồng ý.

{{caseDrs|Mão sứ từ phôi Zolid DRS}}

## Làm gì cho bớt ê?

- Tránh đồ quá nóng, quá lạnh, quá chua trong những ngày đầu.
- Dùng kem đánh răng cho răng nhạy cảm, chải nhẹ.
- Nhai bên còn lại nếu răng còn đau.
- Hỏi bác sĩ hoặc dược sĩ trước khi dùng thuốc giảm đau, nhất là khi bạn có bệnh nền hoặc đang mang thai.

## Khi nào phải đi khám?

- Ê không giảm sau vài tuần
- Đau làm mất ngủ
- Cắn thấy vướng, cộm
- Răng sứ lung lay, nứt hoặc rơi ra
- Sưng nướu, sưng má, sốt

Nếu răng sứ rơi ra, hãy giữ lại và mang theo. Đừng tự dán bằng keo.

## Loại sứ có ảnh hưởng đến ê buốt không?

Có thể có một phần. Dòng sứ quyết định bác sĩ cần mài bao nhiêu để đủ độ dày. Nhưng tình trạng tuỷ trước khi làm, kỹ thuật mài và độ khít thường quan trọng hơn. Tham khảo [các dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid) và hỏi bác sĩ dòng nào hợp với răng của bạn.

Đọc thêm: [chăm sóc răng bọc sứ](/bai-viet/cham-soc-rang-boc-su-zirconia) và [bọc răng sứ bị hôi miệng](/bai-viet/boc-rang-su-bi-hoi-mieng).

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
- [Độ mòn răng đối diện zirconia, Int J Prosthodont 2021](${pubmed(33616572)})
`,
  },
  {
    slug: "dan-su-veneer-hay-boc-rang-su",
    title: "Dán sứ veneer hay bọc răng sứ: khác nhau thế nào?",
    excerpt: "Dán sứ veneer mài ít răng hơn, bọc răng sứ bảo vệ được răng yếu. So sánh lượng răng phải mài, độ bền, chỉ định và câu hỏi nên hỏi trước khi quyết định.",
    cover: "fx",
    body: `
**Veneer** là lớp sứ mỏng dán lên mặt ngoài của răng. **Bọc răng sứ** là chụp sứ ôm trọn cả răng. Veneer chủ yếu để đẹp hơn, còn bọc sứ vừa phục hồi hình dáng vừa bảo vệ răng đã yếu.

## So sánh nhanh

| Tiêu chí | Dán sứ veneer | Bọc răng sứ |
| Phần được che | Mặt ngoài | Toàn bộ thân răng |
| Lượng răng phải mài | Khoảng 3 đến 30% | Khoảng 63 đến 72% |
| Phù hợp | Răng còn khoẻ, muốn sửa màu, hình dáng | Răng vỡ lớn, đã chữa tuỷ, trám lớn |
| Vị trí | Chủ yếu răng cửa | Răng cửa và răng hàm |
| Tuổi thọ trung bình | 10 đến 15 năm | 5 đến 15 năm |

Lượng răng phải mài lấy từ [một nghiên cứu trên răng cửa](${pubmed(12070513)}), tính theo khối lượng thân răng. Tuổi thọ lấy từ Cleveland Clinic, trang về [veneer](${VENEERS}) và [mão răng](${CLINIC}). Hai con số tuổi thọ không so trực tiếp với nhau được, vì răng cần bọc thường đã yếu hơn từ đầu.

## Khi nào veneer hợp lý?

- Răng ngả màu mà tẩy trắng không đủ
- Mẻ nhỏ ở rìa cắn
- Kẽ thưa nhỏ, hình dáng răng chưa đều
- Răng còn nhiều men để dán

Veneer không phải lựa chọn tốt khi răng sâu nhiều hoặc đang có bệnh nướu. Những vấn đề đó cần chữa trước.

## Khi nào nên bọc sứ?

- Răng vỡ lớn hoặc miếng trám chiếm phần lớn thân răng
- Răng hàm đã chữa tuỷ
- Răng làm trụ cho cầu răng
- Thay mão răng cũ đã hỏng

## "Veneer không mài răng" có đúng không?

Đúng trong một số ít trường hợp. Phần lớn veneer sứ vẫn cần mài một lớp men mỏng. Cleveland Clinic cho biết ngay cả loại không mài cũng thường phải lấy đi một ít men. Nếu dán thêm lên răng vốn đã đầy đặn, răng có thể trông dày.

Men răng không mọc lại. Vì vậy phần lớn veneer là lựa chọn lâu dài, không phải thứ thử rồi bỏ.

{{caseLunaris|Mão sứ răng cửa từ phôi Zolid Lunaris}}

## Răng lệch lạc có nên bọc sứ cho đều?

Bọc sứ có thể che được răng lệch nhẹ, nhưng phải mài răng khoẻ. Với răng lệch rõ, **niềng răng** giữ được răng thật. Hãy hỏi về niềng trước, dù mất nhiều thời gian hơn.

## Độ bền của veneer

Một [phân tích gộp năm 2025](${pubmed(39523553)}) ghi nhận khoảng 94 đến 97% veneer sứ thuỷ tinh và sứ feldspar còn trên răng sau hơn 10 năm. Đây là kết quả trong nghiên cứu, với bệnh nhân được chọn kỹ. Veneer zirconia mới có dữ liệu ngắn hạn, khoảng 2,6 năm.

Nghiến răng có thể làm tăng nguy cơ hỏng veneer răng cửa. Hãy nói với bác sĩ nếu bạn hay nghiến.

## Ceramill dùng cho veneer hay bọc sứ?

Răng sứ Ceramill Zolid thường được nhắc đến trong bọc sứ và cầu răng. Nếu bạn dự định dán veneer, hãy hỏi bác sĩ sẽ dùng vật liệu nào và vì sao. Với bọc răng cửa, xem [chọn dòng Ceramill cho răng cửa](/bai-viet/rang-su-ceramill-cho-rang-cua).

## 5 câu nên hỏi bác sĩ

- Răng của tôi còn đủ khoẻ để dán veneer không?
- Phải mài bao nhiêu? Có cách nào mài ít hơn không?
- Tẩy trắng hoặc niềng răng có giải quyết được không?
- Nếu bị bong hoặc vỡ thì xử lý thế nào, chi phí ra sao?
- Tôi có được xem mẫu hoặc thử trước không?

## Nguồn tham khảo

- [Lượng răng phải mài cho từng loại phục hình, J Prosthet Dent 2002](${pubmed(12070513)})
- [Tỉ lệ tồn tại của veneer sứ, J Esthet Restor Dent 2025](${pubmed(39523553)})
- [Nghiến răng và phục hình sứ, J Prosthet Dent 2018](${pubmed(28967401)})
- [Cleveland Clinic, Dental Veneers](${VENEERS})
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "cac-loai-rang-su-hien-nay",
    title: "Các loại răng sứ hiện nay: kim loại, zirconia, sứ thuỷ tinh",
    excerpt: "Phân biệt răng sứ kim loại, zirconia và sứ thuỷ tinh lithium disilicate: độ bền, độ trong, tỉ lệ dùng tốt sau 5 năm và loại nào hợp với từng vị trí răng.",
    cover: "lunaris",
    body: `
Trên bảng giá nha khoa có rất nhiều tên răng sứ, nhưng phần lớn thuộc **ba nhóm vật liệu**: sứ kim loại, zirconia và sứ thuỷ tinh. Hiểu ba nhóm này, bạn sẽ đọc báo giá dễ hơn nhiều.

## Tên thương hiệu khác tên vật liệu

Ceramill, Cercon, Lava là tên thương hiệu của các hãng có dòng sứ zirconia. IPS e.max CAD là tên thương hiệu của một loại sứ thuỷ tinh lithium disilicate. Một thương hiệu còn có thể có nhiều dòng khác nhau.

Vì vậy hãy hỏi đủ ba thông tin: **vật liệu gì, hãng nào, dòng nào**.

## So sánh ba nhóm vật liệu

| Tiêu chí | Sứ kim loại | Zirconia | Sứ thuỷ tinh |
| Cấu tạo | Sườn kim loại phủ sứ | Zirconium dioxide | Lithium disilicate |
| Độ trong | Thấp, kim loại chặn sáng | Vừa, tuỳ dòng | Cao |
| Chịu lực | Tốt | Rất tốt | Khá |
| Che màu cùi răng | Tốt | Tuỳ dòng | Kém hơn |
| Lộ viền kim loại | Có thể | Không | Không |
| Cầu răng dài | Dùng được | Dùng được với dòng phù hợp | Hạn chế |

## Loại nào bền hơn trong miệng?

Con số MPa đo trong phòng thí nghiệm, còn điều bạn quan tâm là răng dùng được bao lâu. Một [phân tích gộp năm 2026](${pubmed(41489982)}) ước tính tỉ lệ mão răng đơn còn dùng được sau 5 năm:

- Sứ thuỷ tinh lithium disilicate nguyên khối: 98,5%
- Sứ kim loại: 97,1%
- Zirconia nguyên khối: 96,8%

Ba nhóm khá gần nhau. Điều này cho thấy **chỉ định đúng và làm khít** quan trọng không kém loại vật liệu.

{{hero|Phôi Zolid Lunaris trong máy phay}}

## Sứ kim loại: khi nào còn hợp lý?

Loại này có lịch sử dùng lâu và chi phí thường thấp hơn. Nhược điểm là kém trong và có thể [lộ viền sẫm ở nướu](/bai-viet/den-vien-nuou-khi-boc-rang-su). Răng hàm phía trong, ít lộ khi cười, vẫn có thể dùng. Hãy báo bác sĩ nếu bạn từng dị ứng kim loại.

## Zirconia: khi nào nên chọn?

- Răng hàm, răng chịu lực nhai mạnh
- Cầu răng
- Cùi răng sẫm màu, cần dòng che màu
- Răng cửa, nếu dùng dòng nhiều lớp có độ trong cao

Zirconia không phải một loại duy nhất. Ví dụ trong Ceramill Zolid, độ trong từ 35 đến 49% và độ bền từ 700 đến 1.200 MPa tuỳ dòng, theo [công bố của hãng](${MAKER}). Xem [bảng so sánh 7 dòng](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Sứ thuỷ tinh: khi nào nên chọn?

Độ trong cao giúp loại này hợp với răng cửa đơn lẻ, veneer và răng có cùi sáng màu. Các [nghiên cứu so sánh](${pubmed(29807742)}) cho thấy nó trong hơn zirconia nhưng cơ tính thấp hơn.

## Vì sao không nên chỉ so con số MPa?

Mỗi hãng có thể đo theo một phép thử khác nhau, ví dụ uốn ba điểm hoặc uốn hai trục. Kết quả từ hai phép thử khác nhau không đặt cạnh nhau được. Độ dày sứ và cách gắn răng cũng làm thay đổi sức chịu lực thực tế.

## Chọn theo vị trí răng

| Tình huống | Vật liệu thường được cân nhắc |
| Một răng cửa, cùi sáng màu | Sứ thuỷ tinh, zirconia nhiều lớp |
| Nhiều răng cửa liền nhau | Zirconia nhiều lớp, sứ thuỷ tinh |
| Răng hàm | Zirconia, sứ kim loại |
| Cầu răng dài | Zirconia dòng bền, sứ kim loại |
| Cùi răng sẫm màu | Zirconia che màu, sứ kim loại |
| Sửa nhẹ màu, hình dáng | [Dán sứ veneer](/bai-viet/dan-su-veneer-hay-boc-rang-su) |

Bác sĩ có thể chọn khác tuỳ khớp cắn và lượng răng còn lại.

## Câu hỏi thường gặp

### Toàn sứ và zirconia có phải là một?

Không hẳn. "Toàn sứ" nghĩa là không có kim loại, gồm cả zirconia và sứ thuỷ tinh.

### Loại đắt nhất có phải loại tốt nhất?

Không. Loại tốt nhất là loại hợp với vị trí, khớp cắn và cùi răng của bạn. Xem [cách đọc báo giá răng sứ](/bai-viet/rang-su-ceramill-gia-bao-nhieu).

### Làm sao biết mình được làm đúng loại?

Yêu cầu ghi tên vật liệu, hãng và dòng vào phiếu điều trị. Với răng sứ Ceramill có mã, bạn có thể [tự tra cứu nguồn gốc](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang).

## Nguồn tham khảo

- [Tỉ lệ tồn tại của mão răng theo vật liệu, Int J Prosthodont 2026](${pubmed(41489982)})
- [So sánh độ bền và độ trong của zirconia và lithium disilicate, J Prosthet Dent 2018](${pubmed(29807742)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Ivoclar, IPS e.max CAD](https://www.ivoclar.com/en_gb/ipsemaxcad)
`,
  },
  {
    slug: "tieu-duong-lam-rang-su",
    title: "Người tiểu đường có làm răng sứ được không?",
    excerpt: "Người tiểu đường vẫn có thể bọc răng sứ hoặc làm cầu răng khi đường huyết ổn định và nướu khoẻ. Những việc cần chuẩn bị, báo bác sĩ và chăm sóc sau đó.",
    cover: "white",
    body: `
Người tiểu đường **vẫn có thể làm răng sứ**. Hai điều kiện quan trọng là đường huyết được kiểm soát và nướu đã ổn định. Bác sĩ nha khoa cần biết bệnh của bạn ngay từ buổi khám đầu.

## Tiểu đường ảnh hưởng đến răng miệng thế nào?

[Viện Nghiên cứu Nha khoa Hoa Kỳ (NIDCR)](${NIDCR_DIABETES}) nêu các vấn đề hay gặp:

- Nguy cơ bệnh nướu cao hơn
- Khô miệng, dễ nhiễm nấm miệng
- Vết thương lâu lành hơn

Mối liên hệ này có hai chiều: bệnh nướu cũng có thể làm đường huyết khó kiểm soát hơn. Vì vậy, chữa nướu không chỉ để làm răng cho đẹp.

## Vì sao phải chữa nướu trước?

Răng sứ cần một nền nướu khoẻ. Nướu viêm dễ chảy máu, khiến lấy dấu kém chính xác. Sau khi điều trị, viền nướu có thể thay đổi vị trí. Nếu gắn răng sứ khi nướu còn viêm, viền răng có thể lộ ra về sau.

## Chuẩn bị trước buổi hẹn

- Mang theo kết quả đường huyết hoặc HbA1c gần nhất
- Ghi lại các thuốc đang dùng, gồm cả insulin và thuốc chống đông
- Hỏi bác sĩ điều trị tiểu đường về thời điểm phù hợp nếu cần thủ thuật
- Ăn uống và dùng thuốc đúng giờ, trừ khi được dặn khác
- Chọn giờ hẹn không trùng bữa ăn, mang theo đồ ngọt phòng khi hạ đường huyết

Nếu thấy run, vã mồ hôi, choáng khi đang làm răng, hãy ra hiệu cho bác sĩ dừng lại ngay.

## Bọc sứ, cầu răng hay implant?

| Phương án | Lưu ý với người tiểu đường |
| Bọc răng sứ | Không phẫu thuật, cần nướu ổn định |
| Cầu răng sứ | Không phẫu thuật, phải làm sạch kỹ dưới nhịp cầu |
| Implant | Có phẫu thuật, cần kiểm soát đường huyết tốt |

[Cleveland Clinic](${IMPLANTS}) xếp tiểu đường không kiểm soát vào nhóm không phù hợp với implant. Khi bệnh đã ổn định, bác sĩ sẽ đánh giá từng trường hợp. Xem thêm: [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

{{white|Phôi Zolid HT+ White}}

## Chăm sóc sau khi làm răng

- Chải răng 2 lần một ngày, làm sạch kẽ mỗi ngày
- Uống đủ nước nếu hay khô miệng
- Khám răng đều hơn nếu bác sĩ đề nghị, vì bệnh nướu dễ tái phát
- Tiếp tục theo dõi đường huyết

## Dấu hiệu cần đi khám sớm

- Nướu sưng, chảy máu, có mủ
- Vết loét trong miệng lâu lành
- Răng lung lay
- Đau hoặc sốt sau thủ thuật

Người tiểu đường không nên chờ xem có tự hết không, vì nhiễm trùng có thể diễn tiến nhanh hơn.

## Loại sứ nào phù hợp?

Bệnh tiểu đường không quyết định loại sứ. Việc chọn vẫn dựa vào vị trí răng, lực nhai và màu cùi răng, như ở bài [các loại răng sứ hiện nay](/bai-viet/cac-loai-rang-su-hien-nay). Điều đáng ưu tiên là viền răng khít và dễ làm sạch.

## Nguồn tham khảo

- [NIDCR, Diabetes & Oral Health](${NIDCR_DIABETES})
- [Cleveland Clinic, Dental Implants](${IMPLANTS})
- [Cleveland Clinic, Gum Disease](${GUMS})
`,
  },
  {
    slug: "mang-thai-co-boc-rang-su-duoc-khong",
    title: "Mang thai có bọc răng sứ được không? Khi nào nên hoãn?",
    excerpt: "Khám và chữa răng cần thiết trong thai kỳ được xem là an toàn. Bọc sứ chỉ để đẹp thì nên chờ sau sinh. Thời điểm phù hợp, chụp phim, thuốc tê và lưu ý.",
    cover: "caseLunaris",
    body: `
Cần tách hai chuyện: **chữa răng cần thiết** và **làm răng để đẹp hơn**. Răng đau, sâu, nhiễm trùng thì nên được điều trị ngay cả khi mang thai. Còn bọc sứ thuần thẩm mỹ thì có thể chờ sau sinh.

## Chữa răng khi mang thai có an toàn không?

[Hiệp hội Nha khoa Hoa Kỳ (ADA)](${ADA_PREGNANCY}) cho biết việc khám, phòng ngừa và điều trị răng cần thiết là an toàn trong suốt thai kỳ. Hội Sản Phụ khoa Hoa Kỳ cũng ủng hộ quan điểm này.

Hoãn điều trị một ổ nhiễm trùng có thể khiến vấn đề phức tạp hơn. Vì vậy, đừng tự chịu đau vì nghĩ mình không được chữa răng.

## Thời điểm nào thuận tiện nhất?

- **3 tháng đầu:** nhiều người buồn nôn, mệt. Vẫn điều trị được khi cần.
- **3 tháng giữa:** thường thoải mái nhất cho việc không gấp.
- **3 tháng cuối:** nằm ngửa lâu có thể khó chịu, choáng. Hãy xin đổi tư thế hoặc nghỉ giữa chừng.

## Chụp phim và thuốc tê

Phim X-quang răng có lượng tia rất thấp và được chụp khi thật sự cần cho chẩn đoán. Một số thuốc tê tại chỗ thường dùng trong nha khoa được ADA cho biết có thể dùng khi mang thai.

Khí cười (nitrous oxide) là chuyện khác: ADA khuyên người mang thai tránh. Mọi loại thuốc giảm đau, kháng sinh đều cần bác sĩ chỉ định. Đừng dùng lại đơn cũ.

## Khi nào nên hoãn bọc răng sứ?

- Răng khoẻ, chỉ muốn trắng hoặc đều hơn
- Đang nghén nhiều, dễ nôn khi lấy dấu
- Nướu đang sưng do thay đổi nội tiết
- Kế hoạch dài, nhiều răng, cần nhiều buổi

Nướu dễ sưng và chảy máu hơn trong thai kỳ. Lấy dấu lúc này có thể kém chính xác, và viền nướu có thể thay đổi sau sinh.

{{lunaris|Phôi Zolid Lunaris}}

## Khi nào không nên chờ?

- Răng vỡ lớn, có nguy cơ gãy thêm
- Răng đã chữa tuỷ, cần được bảo vệ
- Mão cũ bung, hở, thức ăn mắc vào
- Đau, sưng, có mủ

Bác sĩ có thể xử lý phần cấp thiết trước, gắn răng tạm, rồi hoàn thiện răng sứ sau sinh.

## Cần báo gì cho nha sĩ?

- Tuổi thai và ngày dự sinh
- Thai kỳ có nguy cơ hay biến chứng không
- Thuốc, vitamin đang dùng
- Tên bác sĩ sản khoa để liên hệ khi cần

## Đang cho con bú thì sao?

Phần lớn việc làm răng vẫn thực hiện được. Hãy nói rõ là bạn đang cho con bú để bác sĩ chọn thuốc phù hợp.

## Chăm sóc răng trong thai kỳ

- Chải răng 2 lần một ngày với kem có fluor
- Sau khi nôn, súc miệng bằng nước trước, đợi một lúc rồi mới chải
- Dùng chỉ nha khoa mỗi ngày
- Khám và làm sạch răng định kỳ

Đang chuẩn bị mang thai và có răng cần bọc? Khám sớm giúp bạn có đủ thời gian. Tham khảo [quy trình bọc răng sứ](/bai-viet/quy-trinh-boc-rang-su).

## Nguồn tham khảo

- [ADA, Pregnancy](${ADA_PREGNANCY})
`,
  },
  {
    slug: "tay-trang-rang-khi-da-boc-su",
    title: "Đã bọc răng sứ có tẩy trắng răng được không?",
    excerpt: "Thuốc tẩy trắng chỉ làm trắng răng thật, không đổi màu răng sứ. Nên tẩy trắng trước khi bọc sứ, xử lý thế nào khi răng sứ và răng thật lệch màu nhau.",
    cover: "preshades",
    body: `
**Tẩy trắng không làm răng sứ trắng hơn.** Theo [Hiệp hội Nha khoa Hoa Kỳ (ADA)](${ADA_WHITENING}), chỉ răng thật mới đổi màu khi tẩy. Mão sứ, veneer và miếng trám giữ nguyên màu ban đầu.

Vì vậy, nếu bạn định vừa tẩy trắng vừa bọc sứ, **thứ tự rất quan trọng**.

## Nên tẩy trắng trước hay bọc sứ trước?

Tẩy trắng trước. Trình tự hợp lý là:

- Khám, chữa sâu răng và viêm nướu
- Tẩy trắng răng thật
- Chờ màu răng ổn định, bác sĩ sẽ hẹn thời gian cụ thể
- Lấy màu răng sứ theo màu mới
- Làm và gắn răng sứ

Làm ngược lại, răng thật trắng lên còn răng sứ đứng yên, hai bên sẽ lệch màu.

## Đã có răng sứ rồi thì sao?

| Tình huống | Hướng xử lý thường được cân nhắc |
| Răng sứ sáng hơn răng thật | Tẩy trắng răng thật cho gần với răng sứ |
| Răng sứ tối hơn răng thật | Tẩy trắng làm lệch thêm, cân nhắc thay răng sứ |
| Răng sứ bám màu bề mặt | Làm sạch, đánh bóng tại nha khoa |
| Răng sứ ở răng hàm, ít lộ | Thường không cần đổi |

## Vì sao răng sứ trông như bị ố?

Bề mặt sứ được đánh bóng tốt rất khó bám màu. Khi răng sứ trông tối đi, thường là do:

- Cao răng, mảng bám từ trà, cà phê, thuốc lá
- Bề mặt sứ bị xước hoặc mất độ bóng
- Răng thật bên cạnh thay đổi màu
- Nướu tụt để lộ chân răng, xem [đen viền nướu](/bai-viet/den-vien-nuou-khi-boc-rang-su)

## Tẩy trắng có làm hỏng răng sứ không?

Hãy báo bác sĩ về mọi răng sứ, veneer, miếng trám trước khi tẩy. Bác sĩ sẽ chọn sản phẩm và cách bảo vệ nướu phù hợp. Không nên tự mua thuốc tẩy nồng độ cao không rõ nguồn gốc.

## Những cách không nên thử

- Chà răng bằng baking soda, chanh, than hoạt tính
- Dùng kem đánh răng nhiều hạt mài mỗi ngày
- Tự cạo vết ố trên răng sứ

Những cách này có thể làm xước sứ và mòn men răng thật. Bề mặt xước còn dễ bám màu hơn.

{{preshades|Phôi Zolid HT+ Preshades}}

## Muốn răng trắng, có cần bọc sứ?

Không nhất thiết. Nếu răng khoẻ và chỉ ngả màu, tẩy trắng giữ được men răng nên đáng thử trước. Khi tẩy không đủ, có thể bàn đến [dán sứ veneer hay bọc răng sứ](/bai-viet/dan-su-veneer-hay-boc-rang-su).

## Ai nên thận trọng khi tẩy trắng?

- Răng đang ê buốt, mòn cổ răng
- Có sâu răng hoặc viêm nướu chưa điều trị
- Phụ nữ mang thai, cho con bú
- Trẻ em và thanh thiếu niên

Ê nhẹ trong thời gian tẩy là chuyện thường gặp. Nếu đau nhiều, hãy ngừng và liên hệ bác sĩ.

## Giữ màu cho đều về lâu dài

Răng thật vẫn ngả màu dần theo tuổi và thói quen ăn uống, còn răng sứ thì không. Để hai bên ít lệch, hãy hạn chế thuốc lá, súc miệng sau khi uống trà, cà phê và làm sạch răng định kỳ.

Chưa chọn màu răng sứ? Đọc [cách đọc bảng màu VITA](/bai-viet/bang-mau-rang-su-vita).

## Nguồn tham khảo

- [ADA, Whitening](${ADA_WHITENING})
`,
  },
  {
    slug: "bang-mau-rang-su-vita",
    title: "Bảng màu răng sứ VITA: A1, A2, B1, BL là gì?",
    excerpt: "Cách đọc bảng màu răng sứ VITA với 16 màu từ A1 đến D4 và nhóm trắng sáng BL. Gợi ý chọn màu tự nhiên theo răng bên cạnh, màu da và ánh sáng.",
    cover: "casePreshades",
    body: `
Khi bác sĩ nói "răng của anh chị màu A2", đó là một mã trong **bảng màu VITA**, thang màu răng được dùng phổ biến trong nha khoa. Hiểu mã này giúp bạn trao đổi đúng ý và tránh thất vọng khi nhận răng.

## 16 màu VITA đọc thế nào?

Chữ cái chỉ **tông màu**, con số chỉ **mức đậm**. Số càng lớn, răng càng đậm và tối.

| Nhóm | Tông màu | Các mã |
| A | Nâu đỏ | A1, A2, A3, A3.5, A4 |
| B | Vàng đỏ | B1, B2, B3, B4 |
| C | Xám | C1, C2, C3, C4 |
| D | Xám đỏ | D2, D3, D4 |

## BL là gì?

BL là viết tắt của "bleach", nhóm màu trắng sáng như răng đã tẩy trắng. Nhóm này sáng hơn 16 màu tự nhiên ở trên. Với phôi Ceramill, [Zolid Lunaris và Zolid Bion](/bai-viet/rang-su-ceramill-cho-rang-cua) có 16 màu VITA cùng các màu từ BL0 đến BL4.

Trong nhóm BL, số càng nhỏ thường càng sáng. BL0 là mức rất trắng, dễ nhận ra khi đứng cạnh răng tự nhiên.

## Chọn màu nào cho tự nhiên?

- **Làm một hoặc hai răng:** chọn theo răng bên cạnh, không theo sở thích.
- **Làm cả hàm trên:** nhìn cùng màu răng hàm dưới, vì hai hàm lộ ra cùng lúc khi cười.
- **So với lòng trắng mắt:** nhiều bác sĩ dùng cách này làm mốc. Răng trắng hơn hẳn lòng trắng mắt dễ trông giả.
- **Muốn trắng hơn:** [tẩy trắng răng thật trước](/bai-viet/tay-trang-rang-khi-da-boc-su), rồi mới lấy màu răng sứ.

## Vì sao răng thật không chỉ có một màu?

Cổ răng thường ấm và đậm hơn, rìa cắn trong và nhạt hơn. Một mã màu chỉ mô tả tông chính. Độ trong, độ bóng và cách chuyển màu mới làm răng trông thật.

Phôi nhiều lớp có sẵn chuyển màu từ cổ đến rìa cắn. Phôi trắng thì để kỹ thuật viên nhuộm riêng cho từng người.

{{casePreshades|Cầu răng từ phôi Zolid HT+ Preshades}}

## So màu bằng mắt hay bằng máy?

Một [tổng quan năm 2012](${pubmed(23034418)}) cho thấy máy đo màu có thể cho kết quả chính xác và ổn định hơn mắt thường, dù cần thêm nghiên cứu tốt. Trên thực tế, nhiều phòng khám kết hợp cả hai và gửi kèm ảnh chụp cho labo.

## Mẹo khi đi so màu răng

- So màu **đầu buổi hẹn**, trước khi răng bị khô. Răng khô trông trắng hơn thực tế.
- Đứng gần cửa sổ, xem dưới ánh sáng ban ngày.
- Không tô son đậm, tránh mặc áo màu quá rực.
- Làm sạch răng trước, để cao răng và vết ố không đánh lừa mắt.
- Xin chụp ảnh răng cạnh thanh so màu để lưu lại.

## Màu cùi răng ảnh hưởng ra sao?

Sứ càng trong thì màu bên dưới càng dễ lộ. Hai người cùng chọn A1 vẫn có thể ra hai kết quả khác nhau nếu một người có cùi răng sẫm. Hãy hỏi bác sĩ có cần dòng che màu tốt hơn không, xem [bảng độ trong của các dòng Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Gắn rồi có đổi màu được không?

Không. Màu nằm trong sứ và được cố định khi nung. Vì vậy hãy **thử răng trước khi gắn vĩnh viễn**, soi gương dưới nhiều nguồn sáng và rủ người thân cùng xem.

## Câu hỏi thường gặp

### A1 và B1, màu nào trắng hơn?

Cả hai đều thuộc nhóm sáng trong thang VITA. A1 hơi ấm hơn, B1 thường được cảm nhận sáng và ngả vàng nhẹ. Nên nhìn thanh màu thật thay vì ảnh trên mạng, vì màn hình hiển thị sai màu.

### Người lớn tuổi nên chọn màu nào?

Không có quy định. Răng thật thường đậm dần theo tuổi, nên chọn quá trắng có thể lệch với các răng còn lại.

## Nguồn tham khảo

- [Tổng quan về phương pháp so màu răng, Quintessence Int 2012](${pubmed(23034418)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "nghien-rang-co-boc-rang-su-duoc-khong",
    title: "Nghiến răng có bọc răng sứ được không? Lưu ý chọn sứ",
    excerpt: "Người nghiến răng vẫn có thể bọc sứ nếu kiểm soát lực, chọn đúng vật liệu và đeo máng ban đêm. Dấu hiệu nghiến răng và điều cần bàn trước với bác sĩ.",
    cover: "bion",
    body: `
Người nghiến răng **vẫn có thể bọc răng sứ**. Nhưng lực nghiến mạnh và lặp lại khiến kế hoạch phải khác: chọn vật liệu bền, chỉnh khớp cắn kỹ và thường cần **máng chống nghiến** khi ngủ.

## Làm sao biết mình nghiến răng?

Nhiều người nghiến khi ngủ mà không hay. [Cleveland Clinic](${BRUXISM}) nêu các dấu hiệu:

- Nhức đầu hoặc đau mặt vào buổi sáng
- Mỏi, đau cơ hàm
- Đau tai, ù tai
- Khó há hoặc ngậm miệng
- Đau khi ăn

Người ngủ cùng nghe tiếng ken két, hoặc bác sĩ thấy răng mòn phẳng, cũng là gợi ý rõ.

## Vì sao phải nói với bác sĩ trước?

Nếu nghiến răng không được phát hiện, sứ có thể mẻ, bung hoặc làm đau khớp hàm. Bác sĩ cần biết để:

- Chọn dòng sứ có độ bền phù hợp
- Thiết kế mặt nhai ít điểm chạm mạnh
- Chỉnh khớp cắn khi đưa hàm sang bên
- Lên kế hoạch làm máng bảo vệ

## Nghiên cứu nói gì?

Bằng chứng hiện còn hạn chế:

- Một [phân tích gộp năm 2018](${pubmed(28967401)}) thấy nghiến răng làm tăng nguy cơ hỏng **veneer răng cửa**. Với phục hình sứ nói chung, dữ liệu chưa đủ để kết luận.
- Một [tổng quan năm 2022](${pubmed(34615842)}) xem zirconia nguyên khối là lựa chọn khả thi cho mão đơn, nhất là vùng răng sau. Riêng nghiên cứu có người nghiến răng cho kết quả về độ kín của viền răng kém hơn hẳn. Các nghiên cứu này chỉ theo dõi trung bình khoảng một năm.

Nói ngắn gọn: vật liệu bền giúp ích, nhưng không thay được việc kiểm soát lực nghiến.

## Chọn loại sứ nào?

| Vị trí | Hướng thường được cân nhắc |
| Răng hàm | Zirconia nguyên khối, dòng bền |
| Răng cửa | Zirconia nhiều lớp có độ bền cao hơn |
| Cầu răng | Dòng được chỉ định cho cầu dài |
| Veneer | Cân nhắc kỹ, bàn về máng bảo vệ |

Trong Ceramill Zolid, Bion và HT+ White có độ bền 1.100 MPa, ZI 1.200 MPa, còn FX Multilayer 700 MPa, theo [hãng](${MAKER}). Xem [bảng so sánh đầy đủ](/bai-viet/cac-dong-rang-su-ceramill-zolid).

**Nguyên khối** là từ đáng nhớ: răng phay từ một khối, không có lớp sứ phủ bên ngoài để bong.

{{bion|Phôi Zolid Bion}}

## Zirconia cứng quá có làm mòn răng đối diện?

Bề mặt đánh bóng kỹ gây mòn ở mức chấp nhận được trong [các nghiên cứu trên người](${pubmed(33616572)}). Nhưng các nghiên cứu này theo dõi ngắn, và người nghiến răng cần được kiểm tra đều hơn. Sau mỗi lần mài chỉnh, răng sứ phải được đánh bóng lại.

## Máng chống nghiến dùng thế nào?

- Làm riêng theo hàm của bạn, thường đeo khi ngủ
- Lấy dấu **sau khi** gắn răng sứ, vì máng cũ sẽ không còn vừa
- Rửa bằng nước mát, để khô, cất trong hộp
- Mang theo khi tái khám để kiểm tra vết mòn

Máng bảo vệ răng nhưng không chữa nguyên nhân gây nghiến.

## Giảm nghiến răng bằng cách nào?

- Giảm căng thẳng, ngủ đủ giấc
- Hạn chế cà phê, rượu, thuốc lá, nhất là buổi tối
- Khám nếu bạn ngáy to hoặc nghi ngưng thở khi ngủ
- Hỏi bác sĩ kê đơn nếu nghiến răng xuất hiện sau khi dùng thuốc mới

## Khi nào nên hoãn bọc sứ?

Khi hàm đang đau, há miệng khó hoặc khớp cắn chưa ổn định. Điều trị những vấn đề này trước giúp răng sứ có cơ hội bền hơn.

Nếu răng sứ đã bị mẻ vì nghiến, đọc [răng sứ bị vỡ, mẻ phải làm sao](/bai-viet/rang-su-bi-vo-me-roi-ra).

## Nguồn tham khảo

- [Cleveland Clinic, Bruxism](${BRUXISM})
- [Nghiến răng và phục hình sứ, J Prosthet Dent 2018](${pubmed(28967401)})
- [Zirconia nguyên khối trên răng thật, J Prosthodont Res 2022](${pubmed(34615842)})
- [Độ mòn răng đối diện zirconia, Int J Prosthodont 2021](${pubmed(33616572)})
`,
  },
  {
    slug: "rang-su-bi-vo-me-roi-ra",
    title: "Răng sứ bị mẻ, vỡ hoặc rơi ra: xử lý thế nào?",
    excerpt: "Việc cần làm ngay khi răng sứ bị mẻ, nứt hoặc bung ra: giữ lại mảnh vỡ, không tự dán keo, bảo vệ cùi răng. Khi nào sửa được và khi nào phải làm lại.",
    cover: "caseDrs",
    body: `
Răng sứ rơi ra hoặc bị mẻ thường **không phải cấp cứu**, nhưng cần khám sớm. Cùi răng bên trong không còn được che chở nên dễ ê, sâu và gãy.

## Làm gì ngay lúc đó?

- Lấy răng sứ hoặc mảnh vỡ ra khỏi miệng để tránh nuốt phải.
- Rửa nhẹ bằng nước, cho vào hộp nhỏ sạch và mang theo khi đi khám.
- Súc miệng bằng nước ấm.
- Tránh nhai bên đó, tránh đồ quá nóng, lạnh hoặc ngọt.
- Gọi phòng khám đã làm răng và mô tả tình trạng.

## Những việc không nên làm

- **Không dán bằng keo dán sắt, keo 502.** Keo có thể gây bỏng mô và làm răng không gắn lại được.
- Không tự mài cạnh sắc bằng giũa.
- Không cố ấn răng vào nếu thấy vướng hoặc đau.
- Không đeo răng sứ lỏng khi ngủ vì có thể hít phải.

Nếu bạn nghi mình đã hít phải mảnh vỡ, ho nhiều hoặc khó thở, hãy **đến cơ sở y tế ngay**.

## Khi nào phải đi khám gấp?

- Chảy máu không cầm
- Đau dữ dội, sưng mặt, sốt
- Cùi răng gãy sát nướu
- Tai nạn, va đập mạnh vào hàm

## Sửa lại hay làm mới?

| Tình trạng | Hướng xử lý thường gặp |
| Mẻ rất nhỏ, không vướng | Đánh bóng lại |
| Mẻ lớp sứ phủ, sườn còn tốt | Có thể trám sửa tại ghế |
| Răng rơi ra, còn nguyên, cùi răng tốt | Có thể làm sạch và gắn lại |
| Nứt, vỡ xuyên thân răng | Làm răng mới |
| Cùi răng sâu hoặc gãy | Điều trị cùi trước, rồi làm răng mới |

Một [bài tổng quan năm 2013](${pubmed(23283924)}) cho biết sửa sứ mẻ ngay trong miệng là lựa chọn chấp nhận được khi chưa thể thay răng. Kết quả phụ thuộc nhiều vào cách xử lý bề mặt sứ.

## Vì sao răng sứ bị mẻ hoặc bung?

- Cắn vật cứng, dùng răng mở nắp chai
- [Nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong) mà không đeo máng bảo vệ
- Khớp cắn cộm nhưng không chỉnh
- Cùi răng quá ngắn, ít chỗ bám
- Sâu răng dưới mão làm mất độ bám
- Xi măng gắn đã thoái hoá theo thời gian

Biết đúng nguyên nhân rất quan trọng. Nếu chỉ gắn lại mà không sửa nguyên nhân, răng dễ bung lần nữa.

{{caseDrs|Mão sứ từ phôi Zolid DRS}}

## Zirconia có dễ mẻ không?

Zirconia **nguyên khối** ít mẻ hơn loại có đắp thêm lớp sứ, theo [phân tích gộp năm 2023](${pubmed(37626273)}). Dù vậy, không loại sứ nào không thể vỡ. Độ dày, khớp cắn và lực nhai đều có vai trò.

## Có được bảo hành không?

Tuỳ điều khoản của phòng khám và labo. Hãy chuẩn bị:

- Thẻ và [mã răng sứ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang)
- Ngày gắn răng, hoá đơn hoặc phiếu điều trị
- Ảnh chụp răng và mảnh vỡ
- Mô tả bạn đang ăn hoặc làm gì khi răng vỡ

Nhiều nơi không bảo hành trường hợp tai nạn hoặc cắn vật cứng. Nên hỏi rõ trước khi làm răng.

## Phòng ngừa

- Không cắn đá, xương, hạt cứng
- Đeo máng nếu nghiến răng, đeo bảo vệ hàm khi chơi thể thao va chạm
- Tái khám định kỳ để phát hiện răng lỏng sớm
- Đi chỉnh ngay khi thấy cộm

Xem thêm [cách chăm sóc răng bọc sứ](/bai-viet/cham-soc-rang-boc-su-zirconia).

## Nguồn tham khảo

- [Sửa sứ mẻ trong miệng, J Am Dent Assoc 2013](${pubmed(23283924)})
- [Zirconia nguyên khối và zirconia đắp sứ, Clin Oral Investig 2023](${pubmed(37626273)})
`,
  },
  {
    slug: "boc-rang-su-cho-rang-da-lay-tuy",
    title: "Răng đã lấy tuỷ có cần bọc răng sứ không?",
    excerpt: "Răng hàm đã lấy tuỷ thường được khuyên bọc sứ vì mất nhiều mô và dễ gãy. Khi nào có thể chỉ trám, nên bọc lúc nào và chọn sứ ra sao khi răng đổi màu.",
    cover: "fx",
    body: `
**Phần lớn răng hàm đã lấy tuỷ nên được bọc**, vì răng thường đã mất nhiều mô do sâu, vỡ và do mở đường vào tuỷ. Nhưng không phải răng nào cũng bắt buộc. Quyết định dựa vào lượng răng còn lại và lực nhai tại vị trí đó.

## Vì sao răng lấy tuỷ dễ gãy hơn?

Nguyên nhân chính là **mất mô răng**, không phải chỉ vì răng "chết". Lỗ sâu, miếng trám cũ và lỗ mở tuỷ cộng lại làm thành răng mỏng đi. Khi nhai, các thành này có thể tách ra và nứt.

Răng đã lấy tuỷ cũng không còn cảm giác nóng, lạnh. Bạn có thể nhận ra vấn đề muộn hơn.

## Khi nào nên bọc, khi nào có thể trám?

| Tình trạng răng | Hướng thường được cân nhắc |
| Răng hàm mất nhiều thành | Bọc sứ hoặc phục hình che phủ múi răng |
| Răng hàm còn gần như nguyên | Có thể trám, theo dõi |
| Răng cửa còn nhiều mô, lỗ mở nhỏ | Thường có thể trám |
| Răng cửa vỡ lớn hoặc đổi màu nhiều | Cân nhắc bọc sứ |
| Răng làm trụ cầu | Bọc sứ |

[Cleveland Clinic](${ROOT_CANAL}) mô tả việc gắn mão vĩnh viễn là bước sau điều trị tuỷ. Trong khi đó, một [tổng quan Cochrane](${pubmed(26403154)}) cho biết chưa đủ bằng chứng để khẳng định bọc luôn tốt hơn trám. Vì vậy, hãy hỏi bác sĩ lý do cụ thể với răng của bạn.

## Nên bọc sau bao lâu?

Bác sĩ thường muốn chắc răng đã hết đau và ổn định trước khi làm mão. Tuy nhiên, để quá lâu với miếng trám tạm thì răng có nguy cơ gãy hoặc nhiễm khuẩn trở lại.

Trong thời gian chờ, **đừng nhai mạnh ở răng đó**. Nếu miếng trám tạm rơi, hãy quay lại sớm.

## Chốt và cùi giả là gì?

Khi phần răng còn lại quá ít, bác sĩ có thể đặt chốt trong ống tuỷ và đắp lại cùi để mão có chỗ bám. Chốt giúp giữ cùi, không làm chân răng khoẻ hơn. Răng còn đủ mô thì không cần chốt.

## Răng đổi màu nên chọn sứ nào?

Răng lấy tuỷ có thể ngả xám hoặc nâu. Nếu dùng sứ quá trong, màu này có thể lộ ra. Các hướng thường gặp:

- Tẩy trắng từ bên trong trước khi phục hình, nếu phù hợp
- Đắp cùi bằng vật liệu sáng màu
- Chọn dòng sứ che màu tốt hơn, ví dụ Zolid ZI có [độ trong 35%](/bai-viet/cac-dong-rang-su-ceramill-zolid)

{{fx|Phôi Zolid FX Multilayer}}

## Bọc rồi dùng được bao lâu?

Một [tổng quan năm 2024](${pubmed(37549135)}) ghi nhận khoảng 84 đến 98% mão trên răng đã chữa tuỷ còn tồn tại sau 5 đến 10 năm, tuỳ nghiên cứu. Lượng mô răng còn lại, chất lượng điều trị tuỷ và vệ sinh hằng ngày đều ảnh hưởng.

## Dấu hiệu cần khám lại

- Đau khi cắn
- Nướu nổi mụn nhỏ, có mủ
- Sưng quanh răng
- Răng hoặc mão lung lay

Răng đã lấy tuỷ **vẫn có thể đau** nếu nhiễm trùng ở chóp chân răng, nứt chân răng hoặc viêm nướu. Khi đó bác sĩ có thể chữa tuỷ lại hoặc chọn hướng khác.

## Chưa đau có phải lấy tuỷ trước khi bọc không?

Thường là không, nếu tuỷ còn khoẻ. Xem phần giải thích ở bài [răng bọc sứ bị ê buốt](/bai-viet/rang-boc-su-bi-e-buot).

## Nguồn tham khảo

- [Cleveland Clinic, Root Canal](${ROOT_CANAL})
- [Mão răng và trám cho răng đã chữa tuỷ, Cochrane 2015](${pubmed(26403154)})
- [Tỉ lệ tồn tại của răng chữa tuỷ được bọc, Eur J Prosthodont Restor Dent 2024](${pubmed(37549135)})
`,
  },
  {
    slug: "quy-trinh-boc-rang-su",
    title: "Quy trình bọc răng sứ: mấy bước, mất bao lâu?",
    excerpt: "Các bước bọc răng sứ từ khám, mài răng, lấy dấu, đeo răng tạm đến thử và gắn răng. Mỗi bước làm gì, có đau không, cần mấy buổi hẹn và nên kiểm tra gì.",
    cover: "hero",
    body: `
Bọc răng sứ thường cần **ít nhất hai buổi hẹn**: một buổi mài răng, lấy dấu và một buổi thử, gắn răng. Răng phải chữa tuỷ, chữa nướu hoặc làm nhiều răng sẽ cần thêm thời gian.

## Bước 1: Khám và lên kế hoạch

Bác sĩ kiểm tra răng, nướu, khớp cắn và chụp phim nếu cần. Đây là lúc quan trọng nhất để hỏi, vì **mài răng là bước không quay lại được**.

Bạn nên biết rõ:

- Vì sao răng này cần bọc, có cách nào ít xâm lấn hơn không
- Dùng vật liệu, hãng và dòng nào
- Tổng chi phí và điều kiện bảo hành

## Bước 2: Điều trị trước khi bọc

Sâu răng, viêm nướu và tuỷ viêm phải được xử lý trước. Bỏ qua bước này là nguyên nhân của nhiều rắc rối về sau, như [hôi miệng](/bai-viet/boc-rang-su-bi-hoi-mieng) hoặc đau kéo dài.

## Bước 3: Gây tê và mài răng

Bác sĩ gây tê tại chỗ rồi mài răng để tạo chỗ cho mão sứ. Bạn có thể thấy rung và ê ở nướu, nhưng không nên đau nhói. Nếu đau, hãy ra hiệu để được gây tê thêm.

Lượng mài tuỳ loại sứ, vị trí và hình dáng răng. Răng còn nhiều mô khoẻ thì nên được giữ tối đa.

## Bước 4: So màu và lấy dấu

Màu răng được chọn theo [bảng màu VITA](/bai-viet/bang-mau-rang-su-vita). Dấu răng có thể lấy bằng khay vật liệu mềm hoặc máy quét trong miệng.

Một [phân tích gộp năm 2023](${pubmed(37102534)}) cho thấy lấy dấu kỹ thuật số cho độ khít tương đương hoặc nhỉnh hơn một chút so với cách truyền thống với mão sứ đơn. Cả hai cách đều dùng được khi làm đúng kỹ thuật.

## Bước 5: Đeo răng tạm

Răng tạm che cùi răng, giữ chỗ và giúp bạn ăn nói trong lúc chờ. Răng này yếu hơn răng sứ, nên:

- Tránh đồ dai, dính và cứng
- Chải nhẹ, kéo chỉ nha khoa ra theo chiều ngang
- Gọi phòng khám nếu răng tạm rơi ra

## Bước 6: Labo chế tác

Với phôi Ceramill Zolid, kỹ thuật viên thiết kế răng trên máy tính, phay từ phôi, nung, rồi nhuộm và đánh bóng. Zirconia co lại khi nung, nên labo phải nhập đúng hệ số co của từng phôi.

{{hero|Đặt phôi Zolid Lunaris vào máy phay}}

## Bước 7: Thử răng

Đừng vội ở bước này. Hãy kiểm tra cùng bác sĩ:

| Kiểm tra | Bạn cần để ý |
| Khớp cắn | Không cộm khi ngậm và đưa hàm sang bên |
| Kẽ răng | Chỉ nha khoa qua được, không quá lỏng |
| Viền răng | Không cấn, không thấy khe |
| Màu và hình dáng | Xem dưới ánh sáng tự nhiên |

Nếu chưa ưng, hãy nói **trước khi gắn vĩnh viễn**.

## Bước 8: Gắn vĩnh viễn và nhận thẻ

Bác sĩ gắn răng, làm sạch xi măng thừa và chỉnh khớp cắn lần cuối. Hãy xin phiếu ghi tên dòng phôi, labo và thẻ có mã. Bạn có thể [tra mã ngay trên điện thoại](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang).

## Tổng cộng mất bao lâu?

| Trường hợp | Thời gian thường gặp |
| Một răng, tuỷ và nướu khoẻ | Hai buổi, cách nhau vài ngày đến khoảng hai tuần |
| Có chữa tuỷ hoặc chữa nướu | Thêm từ một đến vài tuần |
| Nhiều răng hoặc cả hàm | Tuỳ kế hoạch, thường nhiều buổi thử |
| Làm trong ngày | Có thể, nếu đủ thiết bị và ca phù hợp |

Thời gian thực tế do phòng khám và labo sắp xếp. Phôi Zolid DRS được thiết kế để nung nhanh, khoảng 20 phút theo [hãng](${MAKER}), nhưng các bước khám, thử và chỉnh vẫn cần đủ thời gian.

## Bọc răng sứ có đau không?

Trong lúc mài đã có thuốc tê. Sau đó, răng có thể ê và nướu hơi đau vài ngày. Xem [ê buốt bao lâu thì hết](/bai-viet/rang-boc-su-bi-e-buot) để biết khi nào cần quay lại.

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
- [Lấy dấu kỹ thuật số và truyền thống, J Indian Prosthodont Soc 2023](${pubmed(37102534)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "bao-nhieu-tuoi-boc-rang-su-duoc",
    title: "Bao nhiêu tuổi thì bọc răng sứ được?",
    excerpt: "Người trẻ có buồng tuỷ lớn nên bọc răng sứ cần cân nhắc kỹ. Tuổi phù hợp, trường hợp trẻ em cần mão răng, và lưu ý cho người lớn tuổi khi làm răng sứ.",
    cover: "caseLunaris",
    body: `
Không có một mốc tuổi áp dụng cho mọi người. Với bọc sứ vì thẩm mỹ, bác sĩ thường muốn chờ đến khi **răng và hàm phát triển ổn định**, tức là ở tuổi trưởng thành. Với răng vỡ hoặc hỏng nặng, quyết định dựa vào nhu cầu điều trị.

## Vì sao người trẻ nên thận trọng?

- **Buồng tuỷ còn lớn.** Mài răng dễ đến gần tuỷ hơn, tăng nguy cơ ê kéo dài hoặc phải chữa tuỷ.
- **Răng còn đang mọc.** Viền nướu thay đổi có thể làm lộ viền răng sứ.
- **Phải thay nhiều lần.** Mão răng trung bình dùng 5 đến 15 năm theo [Cleveland Clinic](${CLINIC}). Bọc càng sớm, số lần làm lại trong đời càng nhiều.
- **Men răng không mọc lại.** Răng khoẻ đã mài thì không quay về như cũ.

## Người trẻ muốn răng đẹp hơn nên làm gì?

Hãy thử các cách giữ răng thật trước:

- Răng lệch: niềng răng
- Răng ngả màu: tẩy trắng dưới sự theo dõi của bác sĩ
- Mẻ nhỏ: trám thẩm mỹ
- Kẽ thưa nhỏ: trám hoặc [dán sứ veneer](/bai-viet/dan-su-veneer-hay-boc-rang-su) khi đủ tuổi

## Khi nào người trẻ vẫn cần bọc?

- Răng vỡ lớn do tai nạn
- Răng đã chữa tuỷ và mất nhiều mô
- Men răng bất thường bẩm sinh, răng yếu hoặc ê nhiều

Bác sĩ có thể dùng phục hình tạm lâu dài, rồi làm răng sứ sau khi răng đã ổn định.

## Trẻ em có bọc răng sứ không?

Răng sữa hỏng nặng đôi khi cần **mão làm sẵn cho trẻ em**. Đây là loại khác với răng sứ chế tác riêng cho người lớn. Một [tổng quan năm 2022](${pubmed(35270531)}) ghi nhận mão zirconia cho răng sữa cho kết quả tốt về nướu và độ bám. Việc này nên do bác sĩ răng trẻ em chỉ định.

{{caseLunaris|Mão sứ răng cửa từ phôi Zolid Lunaris}}

## Người lớn tuổi có làm được không?

Được. Tuổi cao không phải là lý do để từ chối. Điều cần xem là:

| Yếu tố | Vì sao quan trọng |
| Nướu và xương quanh răng | Răng lung lay không nên bọc ngay |
| Khô miệng do thuốc | Dễ sâu ở viền mão |
| Bệnh nền, thuốc chống đông | Cần báo trước khi làm thủ thuật |
| Khả năng tự vệ sinh răng | Ảnh hưởng đến kiểu phục hình |

Với người khó tự vệ sinh, thiết kế đơn giản, dễ làm sạch thường tốt hơn thiết kế cầu kỳ.

## Câu nên hỏi trước khi quyết định

- Răng này có thật sự cần bọc không?
- Nếu chờ thêm vài năm thì có rủi ro gì?
- Có cách nào giữ được nhiều răng thật hơn không?
- Sau này phải thay thì làm thế nào?

Tham khảo thêm [quy trình bọc răng sứ](/bai-viet/quy-trinh-boc-rang-su).

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
- [Mão zirconia cho răng sữa, Int J Environ Res Public Health 2022](${pubmed(35270531)})
`,
  },
  {
    slug: "so-dau-khi-lam-rang-su",
    title: "Sợ đau khi làm răng sứ? Cách chuẩn bị để bớt lo",
    excerpt: "Sợ nha khoa là chuyện phổ biến. Cách báo với bác sĩ, thống nhất tín hiệu dừng, gây tê, thư giãn và khi nào cần an thần để làm răng sứ nhẹ nhàng hơn.",
    cover: "hero",
    body: `
Sợ đau là lý do khiến nhiều người để răng hỏng nặng mới đi khám. Tin tốt là phần lớn việc bọc răng được làm dưới **gây tê tại chỗ**. Nỗi sợ cũng có cách giảm, nếu bạn nói ra sớm.

## Phần nào có thể khó chịu?

| Bước | Cảm giác thường gặp |
| Tiêm tê | Nhói vài giây |
| Mài răng | Rung, tiếng máy, không nên đau nhói |
| Lấy dấu bằng khay | Căng miệng, có thể buồn nôn |
| Gắn răng | Cảm giác chặt, hơi căng |
| Vài ngày sau | Ê, nướu hơi đau |

Biết trước từng bước giúp bớt bất ngờ. Xem [quy trình bọc răng sứ](/bai-viet/quy-trinh-boc-rang-su) để hình dung cụ thể.

## Nói gì với bác sĩ?

Hãy nói ngay từ lúc đặt hẹn, đừng đợi đến khi nằm lên ghế:

- "Tôi rất sợ tiếng máy."
- "Lần trước tôi được tê nhưng vẫn đau."
- "Tôi dễ buồn nôn khi lấy dấu."
- "Tôi muốn được báo trước mỗi khi làm bước mới."

Bác sĩ biết rõ nỗi sợ của bạn thì mới điều chỉnh được.

## Thống nhất tín hiệu dừng

Giơ tay trái là cách thường dùng. Khi bạn ra hiệu, bác sĩ dừng lại. Chỉ riêng việc biết mình **có thể dừng bất cứ lúc nào** đã giúp nhiều người bình tĩnh hơn.

## Những cách không dùng thuốc

Một [tổng quan năm 2022](${pubmed(35735746)}) về người lớn sợ nha khoa liệt kê các cách như thả lỏng cơ, tưởng tượng có hướng dẫn, đánh lạc hướng và làm quen dần. Các cách này gần như không có tác dụng phụ. Bạn có thể thử:

- Hít vào 4 giây, thở ra 6 giây, lặp lại vài phút
- Nghe nhạc bằng tai nghe
- Chọn giờ hẹn buổi sáng, đỡ phải lo cả ngày
- Đi cùng người thân
- Chỉ khám và hỏi trong buổi đầu, chưa điều trị

## Khi nào cần thuốc an thần?

Khi nỗi sợ quá lớn, ca làm dài hoặc phản xạ nôn mạnh. Có các mức từ khí cười, thuốc uống đến tiêm tĩnh mạch. Theo tổng quan trên, các phương pháp này có tác dụng phụ, chống chỉ định và làm tăng chi phí.

Chỉ thực hiện ở nơi có nhân sự và thiết bị theo dõi phù hợp. Hãy khai đủ bệnh nền, thuốc đang dùng và **có người đưa về** nếu được yêu cầu.

{{hero|Phôi sứ được phay tại labo, không phải trong miệng bạn}}

## Dễ buồn nôn khi lấy dấu thì sao?

Hỏi phòng khám có máy quét trong miệng không. [Lấy dấu kỹ thuật số](/bai-viet/lay-dau-rang-ky-thuat-so) không cần khay vật liệu đầy trong miệng nên nhiều người thấy dễ chịu hơn. Nếu lấy dấu thường, hãy ngồi hơi cúi và thở đều bằng mũi.

## Thuốc tê không đủ thì làm sao?

Nói ngay. Răng đang viêm khó tê hơn bình thường. Bác sĩ có thể chờ thêm, tiêm bổ sung hoặc dời buổi hẹn. Bạn không cần cố chịu.

## Sau khi về nhà

- Đợi hết tê rồi mới ăn để không cắn phải môi, lưỡi
- Ăn đồ mềm, ấm trong ngày đầu
- Dùng thuốc giảm đau đúng chỉ định
- Gọi phòng khám nếu đau tăng dần, xem [khi nào ê buốt là đáng lo](/bai-viet/rang-boc-su-bi-e-buot)

## Nguồn tham khảo

- [Kiểm soát lo âu nha khoa ở người lớn, Aust Dent J 2022](${pubmed(35735746)})
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "rang-su-chup-mri-di-ung-kim-loai",
    title: "Có răng sứ chụp MRI được không? Dị ứng kim loại thì sao?",
    excerpt: "Răng sứ thường không cản trở việc chụp MRI nhưng kim loại trong miệng có thể làm nhiễu ảnh vùng mặt. Lưu ý khi dị ứng niken và cách chọn loại răng sứ.",
    cover: "zi",
    body: `
Người có răng sứ **thường vẫn chụp MRI được**. Điều cần làm là báo cho nhân viên chụp biết trong miệng bạn có những gì, nhất là khi chụp vùng đầu, mặt, cổ.

## Kim loại trong miệng ảnh hưởng gì đến MRI?

Trang thông tin cho bệnh nhân [RadiologyInfo](${MRI}) cho biết miếng trám và mắc cài thường không bị từ trường ảnh hưởng, nhưng **có thể làm méo hình** ở vùng mặt hoặc não. Phục hình có kim loại cũng nên được khai báo theo cách tương tự.

| Trong miệng có | Nên làm gì |
| Răng toàn sứ, zirconia | Báo cho kỹ thuật viên |
| Răng sứ kim loại | Báo, nhất là khi chụp đầu mặt |
| Implant | Báo loại implant nếu biết |
| Hàm tháo lắp có kim loại | Hỏi trước, thường được yêu cầu tháo ra |

Zirconia là gốm, không phải hợp kim. Dù vậy, việc chụp có an toàn hay không do cơ sở chẩn đoán hình ảnh quyết định. Đừng tự kết luận từ tên loại răng.

## Chụp X-quang, CT thì sao?

Vẫn chụp được. Răng sứ và kim loại đều hiện sáng trên phim, có thể che một phần chi tiết phía sau. Bác sĩ đọc phim sẽ tính đến điều này.

## Dị ứng kim loại và răng sứ

Răng sứ kim loại có sườn bằng hợp kim, và một số hợp kim chứa **niken**. Một [bài tổng quan năm 2013](${pubmed(23895079)}) cho biết hợp kim niken có thể dùng an toàn nếu cân nhắc đủ rủi ro, nhưng có thể gây dị ứng và viêm nếu bỏ qua.

Bạn nên báo bác sĩ nếu:

- Từng nổi mẩn khi đeo trang sức, khoá thắt lưng, đồng hồ
- Đã được xác định dị ứng niken hoặc kim loại khác
- Nướu quanh răng sứ kim loại đỏ kéo dài dù vệ sinh tốt

## Nướu đỏ quanh răng sứ có phải do dị ứng?

Phần lớn trường hợp là do mảng bám, viền răng không khít hoặc bệnh nướu. Vì vậy cần khám để loại trừ các nguyên nhân này trước. Đừng vội tháo răng chỉ vì nghi dị ứng. Khi nghi ngờ thật sự, bác sĩ có thể giới thiệu bạn đi làm xét nghiệm da.

{{zi|Phôi Zolid ZI}}

## Dị ứng kim loại nên chọn răng nào?

Răng toàn sứ, gồm zirconia và sứ thuỷ tinh, không có sườn hợp kim nên thường được cân nhắc đầu tiên. Xem [các loại răng sứ hiện nay](/bai-viet/cac-loai-rang-su-hien-nay).

Hãy nói rõ bạn dị ứng chất gì, vì trong điều trị còn có xi măng gắn, vật liệu trám và găng tay cao su.

## Làm sao biết răng cũ của mình có kim loại?

- Xem lại phiếu điều trị hoặc thẻ bảo hành
- Hỏi phòng khám đã làm răng
- Nhìn mặt trong hoặc viền răng: có thể thấy ánh kim loại
- Chụp phim tại nha khoa

Với răng sứ Ceramill có mã, bạn [tra cứu](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) để biết đúng dòng phôi. Nên chụp lại kết quả và lưu trong điện thoại, khi cần chụp MRI thì đưa cho nhân viên xem.

## Nguồn tham khảo

- [RadiologyInfo, MRI Safety](${MRI})
- [Hợp kim niken trong miệng, Expert Rev Med Devices 2013](${pubmed(23895079)})
`,
  },
  {
    slug: "khi-nao-can-thay-rang-su",
    title: "Khi nào cần thay răng sứ cũ? Dấu hiệu và quy trình",
    excerpt: "Răng sứ cũ không cần thay chỉ vì đã đủ số năm. Dấu hiệu nên thay, trường hợp có thể giữ lại, quy trình tháo răng cũ và điều cần hỏi trước khi làm mới.",
    cover: "white",
    body: `
Răng sứ không có "hạn sử dụng" cố định. Mão răng trung bình dùng **5 đến 15 năm**, có khi lâu hơn nhiều, theo [Cleveland Clinic](${CLINIC}). Nên thay khi có vấn đề, không phải chỉ vì đã đủ năm.

## Dấu hiệu nên đi kiểm tra

- Răng lung lay hoặc xoay nhẹ
- Đau, ê trở lại sau thời gian dài ổn định
- Thức ăn hay mắc ở viền
- [Hôi miệng](/bai-viet/boc-rang-su-bi-hoi-mieng) hoặc vị lạ ở một răng
- Nướu quanh răng đỏ, chảy máu
- Sứ nứt, [mẻ](/bai-viet/rang-su-bi-vo-me-roi-ra), có cạnh sắc
- [Viền đen](/bai-viet/den-vien-nuou-khi-boc-rang-su) xuất hiện hoặc rộng ra

## Thay hay giữ?

| Tình trạng | Hướng thường được cân nhắc |
| Sâu dưới mão | Thay, sau khi chữa sâu |
| Viền hở rõ | Thay |
| Vỡ xuyên thân răng | Thay |
| Mẻ nhỏ, không vướng | Đánh bóng hoặc trám sửa |
| Lệch màu, răng vẫn tốt | Tuỳ mong muốn thẩm mỹ |
| Chỉ vì đã trên 10 năm | Theo dõi, chưa cần thay |

Trang về [bệnh nướu](${GUMS}) của Cleveland Clinic cũng nêu việc sửa hoặc tháo mão, cầu răng **không khít** như một phần của điều trị.

## Có nên thay răng sứ kim loại bằng toàn sứ?

Có thể, nếu bạn không ưng viền sẫm, cần thẩm mỹ hơn hoặc dị ứng kim loại. Nhưng nếu răng còn khít, nướu khoẻ và bạn hài lòng, giữ lại cũng hợp lý. Mỗi lần tháo và mài lại đều có thể mất thêm mô răng.

{{white|Phôi Zolid HT+ White}}

## Tháo răng sứ cũ thế nào?

Bác sĩ thường cắt mão cũ rồi tách ra, vì mão đã gắn vĩnh viễn hiếm khi lấy ra còn nguyên. Zirconia rất cứng nên cắt mất thời gian hơn. Bạn được gây tê khi răng còn tuỷ sống.

Sau khi tháo, bác sĩ mới đánh giá được đầy đủ cùi răng. Vì vậy kế hoạch và chi phí **có thể thay đổi**. Hãy hỏi trước các tình huống:

- Cùi răng còn tốt
- Cùi răng sâu, cần đắp lại
- Răng cần chữa tuỷ
- Răng không giữ được

## Thay cả cầu răng thì sao?

Cầu răng là một khối liền, nên một trụ hỏng thường phải tháo cả cầu. Đây là dịp để xem lại phương án, ví dụ [cầu mới hay implant](/bai-viet/cau-rang-su-hay-implant).

## Chuẩn bị trước khi thay

- Mang theo phiếu cũ, thẻ, phim cũ nếu còn
- Ghi lại năm làm răng và những lần sửa
- Chụp ảnh nụ cười hiện tại, nói rõ điều muốn thay đổi
- Hỏi về răng tạm trong thời gian chờ

## Để lần thay này bền hơn

- Tìm đúng nguyên nhân hỏng của răng cũ
- Điều trị nướu ổn định trước khi lấy dấu
- Thử kỹ khớp cắn, độ khít và màu
- Yêu cầu ghi rõ vật liệu, hãng, dòng phôi
- Đeo máng nếu [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong)

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
- [Cleveland Clinic, Gum Disease](${GUMS})
`,
  },
  {
    slug: "lay-dau-rang-ky-thuat-so",
    title: "Lấy dấu răng kỹ thuật số và răng sứ CAD/CAM là gì?",
    excerpt: "Máy quét trong miệng thay khay lấy dấu, rồi răng sứ được thiết kế và phay bằng máy CAD/CAM. So sánh với lấy dấu truyền thống về độ khít, thời gian, chi phí.",
    cover: "material",
    body: `
**CAD/CAM** nghĩa là thiết kế và chế tác bằng máy tính. Trong nha khoa, răng sứ được vẽ trên phần mềm rồi phay tự động từ phôi. **Lấy dấu kỹ thuật số** là bước đầu của quy trình này: một máy quét nhỏ chụp lại răng thành hình 3D.

## Quy trình diễn ra thế nào?

- **Quét:** bác sĩ đưa đầu quét quanh răng, hình 3D hiện trên màn hình.
- **Thiết kế:** kỹ thuật viên vẽ hình dáng răng, kẽ răng và khớp cắn.
- **Phay:** máy cắt răng từ phôi zirconia.
- **Nung:** răng co lại đúng kích thước và đạt độ cứng cuối.
- **Hoàn thiện:** nhuộm màu, đánh bóng, kiểm tra độ khít.

Hệ thống Ceramill của Amann Girrbach phục vụ phần việc tại labo: phần mềm, máy phay, lò nung và phôi Zolid. Xem [hãng đứng sau Ceramill](/bai-viet/hang-amann-girrbach).

## So với lấy dấu truyền thống

| Tiêu chí | Kỹ thuật số | Khay vật liệu mềm |
| Cảm giác | Không có khay đầy miệng | Có thể buồn nôn |
| Sửa lỗi | Quét lại đúng vùng thiếu | Thường phải lấy lại |
| Gửi labo | Gửi tệp | Gửi mẫu thật |
| Viền sâu dưới nướu | Khó quét nếu có máu, nước bọt | Cũng cần nướu khô và khoẻ |
| Thiết bị | Không phải nơi nào cũng có | Phổ biến |

## Có khít hơn không?

- Một [phân tích gộp năm 2023](${pubmed(37102534)}) trên mão sứ đơn cho thấy kỹ thuật số tương đương hoặc nhỉnh hơn một chút về độ khít.
- Một [phân tích năm 2021](${pubmed(32928518)}) không thấy khác biệt rõ ở viền răng trong các nghiên cứu lâm sàng.

Kết luận thực tế: cả hai đều tốt khi làm đúng. **Tay nghề và nướu khoẻ** quan trọng hơn việc phòng khám có máy đời mới.

{{material|Phôi Zolid HT+ White trước khi phay}}

## Vì sao hệ số co lại quan trọng?

Zirconia được phay khi còn mềm và **to hơn kích thước thật**. Khi nung, răng co lại. Mỗi phôi có hệ số co riêng, labo nhập số này vào phần mềm để răng ra đúng cỡ. Nhập sai có thể khiến răng quá chật hoặc quá lỏng.

Đây là một lý do nên dùng phôi có thông tin rõ ràng từ hãng.

## Làm răng sứ trong ngày có được không?

Có thể, nếu phòng khám có đủ thiết bị và răng của bạn đơn giản. Phôi Zolid DRS được làm cho bước nung nhanh, khoảng 20 phút theo [hãng](${MAKER}). Tuy nhiên, răng cần chữa tuỷ, nướu viêm hoặc yêu cầu màu sắc cao thì nên dành thêm thời gian.

## Máy làm hết thì cần gì kỹ thuật viên?

Máy phay chính xác, nhưng con người quyết định hình dáng răng, chỉnh khớp cắn, nhuộm màu và kiểm tra. Hai labo dùng cùng máy và cùng phôi vẫn có thể cho hai kết quả khác nhau.

## Câu nên hỏi phòng khám

- Có máy quét trong miệng không, có tính thêm phí không?
- Răng được làm ở labo nào?
- Dùng phôi hãng nào, dòng nào?
- Tôi có được xem thiết kế trước khi phay không?
- Tệp quét có được lưu để làm lại khi cần không?

Tìm hiểu thêm [quy trình bọc răng sứ từng bước](/bai-viet/quy-trinh-boc-rang-su).

## Nguồn tham khảo

- [Lấy dấu kỹ thuật số và truyền thống, J Indian Prosthodont Soc 2023](${pubmed(37102534)})
- [Độ khít của mão và cầu theo quy trình, J Prosthet Dent 2021](${pubmed(32928518)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "rang-su-tren-implant",
    title: "Răng sứ trên implant: khác gì răng sứ trên răng thật?",
    excerpt: "Mão sứ trên implant được gắn bằng vít hoặc xi măng. So sánh hai cách, độ bền của zirconia trên implant, thời gian chờ và cách vệ sinh để tránh viêm.",
    cover: "caseFx",
    body: `
Một chiếc răng implant gồm ba phần: **trụ** nằm trong xương, **khớp nối** ở giữa và **mão sứ** bên trên. Phần bạn nhìn thấy là mão sứ. Nó có thể làm từ cùng loại phôi với răng sứ thông thường, nhưng cách gắn và cách chăm sóc khác nhau.

## Khác nhau ở đâu?

| Tiêu chí | Trên răng thật | Trên implant |
| Nâng đỡ | Chân răng và dây chằng | Trụ gắn vào xương |
| Sâu răng | Cùi răng vẫn có thể sâu | Trụ không bị sâu |
| Vấn đề thường lo | Sâu dưới mão, viêm tuỷ | Viêm nướu, viêm quanh implant |
| Cảm nhận lực | Có dây chằng, cảm nhận tốt | Kém nhạy hơn |
| Cách gắn | Xi măng | Vít hoặc xi măng |

Vì implant cảm nhận lực kém nhạy, khớp cắn phải được chỉnh kỹ. Bạn có thể không nhận ra mình đang cắn quá mạnh.

## Mất bao lâu mới gắn được răng?

[Cleveland Clinic](${IMPLANTS}) cho biết xương cần khoảng 3 đến 9 tháng để gắn chặt với trụ. Một số ca có thể gắn răng tạm sớm hơn, tuỳ xương và vị trí. Bác sĩ sẽ quyết định, không nên thúc ép bước này.

## Gắn bằng vít hay xi măng?

- **Bắt vít:** tháo ra được để làm sạch hoặc sửa. Có lỗ vít nhỏ, được trám lại bằng vật liệu màu răng.
- **Gắn xi măng:** không có lỗ vít, nhưng xi măng thừa dưới nướu có thể gây viêm.

Một [tổng quan năm 2017](${pubmed(27647536)}) cho thấy xi măng thừa có liên quan đến bệnh quanh implant. Nếu dùng xi măng, việc làm sạch phần thừa và tái khám sớm rất quan trọng.

{{caseFx|Mão sứ từ phôi Zolid FX Multilayer}}

## Zirconia trên implant có bền không?

Một [phân tích gộp năm 2021](${pubmed(34642991)}) ước tính sau 3 năm còn khoảng 96% mão zirconia nguyên khối trên implant. Đây là kết quả khá tốt, nhưng thời gian theo dõi còn ngắn.

Theo Cleveland Clinic, trụ implant có thể dùng rất lâu nếu chăm sóc tốt, còn mão hoặc cầu bên trên dùng khoảng 15 năm. Vì vậy, có thể bạn sẽ phải thay mão mà không cần thay trụ.

## Chọn dòng sứ nào?

- **Răng hàm:** ưu tiên độ bền, răng nguyên khối.
- **Răng cửa:** ưu tiên độ trong và màu. Khớp nối kim loại bên dưới có thể cần dòng che màu tốt.
- **Cầu trên implant:** chọn dòng được chỉ định cho cầu dài.

Xem [bảng so sánh các dòng Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Chăm sóc răng trên implant

- Chải kỹ viền nướu 2 lần một ngày
- Dùng chỉ, bàn chải kẽ hoặc tăm nước mỗi ngày
- Không hút thuốc
- Khám định kỳ, kiểm tra vít và nướu
- Đeo máng nếu [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong)

## Khi nào phải đi khám?

- Mão hoặc trụ lung lay
- Nướu quanh implant chảy máu, sưng, có mủ
- Đau khi nhai
- Nghe tiếng lách cách hoặc thấy răng xoay

Viêm quanh implant giai đoạn đầu có thể không đau, nên khám định kỳ quan trọng hơn chờ triệu chứng.

Chưa quyết định cách thay răng mất? Đọc [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

## Nguồn tham khảo

- [Cleveland Clinic, Dental Implants](${IMPLANTS})
- [Xi măng thừa và bệnh quanh implant, Clin Oral Implants Res 2017](${pubmed(27647536)})
- [Mão toàn sứ trên implant, Clin Oral Implants Res 2021](${pubmed(34642991)})
`,
  },
  {
    slug: "phuc-hinh-rang-su-toan-ham",
    title: "Phục hình răng sứ toàn hàm: khi nào cần, làm thế nào?",
    excerpt: "Răng sứ toàn hàm dành cho người mất nhiều răng, mòn răng nặng hoặc hỏng nhiều răng. Các phương án, quy trình thử, vật liệu và câu hỏi trước khi quyết định.",
    cover: "caseBion",
    body: `
Phục hình toàn hàm là làm lại gần như tất cả răng trên một hoặc hai hàm. Đây là điều trị lớn, dành cho người **thật sự cần khôi phục chức năng nhai**, không phải cách nhanh để có răng trắng đều.

## Ai có thể cần?

- Mất nhiều răng hoặc mất hết răng
- Răng mòn nặng, khớp cắn bị thấp xuống
- Nhiều răng vỡ, sâu lớn, phục hình cũ hỏng
- Men răng bất thường bẩm sinh

## Ai không nên vội?

Người có hàm răng khoẻ, chỉ muốn trắng hoặc đều hơn. Bọc cả hàm nghĩa là **mài nhiều răng khoẻ**, không hoàn lại được, và sẽ phải thay lại nhiều lần trong đời. Hãy hỏi về niềng răng, tẩy trắng hoặc [veneer](/bai-viet/dan-su-veneer-hay-boc-rang-su) trước.

## Các phương án chính

| Phương án | Phù hợp khi |
| Mão và cầu trên răng thật | Còn đủ răng khoẻ làm trụ |
| Cầu toàn hàm trên implant | Mất hết hoặc gần hết răng, xương đủ |
| Hàm phủ tháo lắp trên implant | Muốn dễ tháo ra vệ sinh |
| Hàm tháo lắp thông thường | Không muốn hoặc không thể phẫu thuật |

Không có phương án tốt nhất chung cho mọi người. Sức khoẻ, xương hàm, khả năng vệ sinh và chi phí đều ảnh hưởng.

## Quy trình thường gồm những gì?

- Khám tổng quát, chụp phim, đánh giá khớp hàm
- Chữa nướu, nhổ răng không giữ được
- Dựng mẫu nụ cười và khớp cắn mới
- **Đeo răng tạm một thời gian** để thử ăn, nói và kiểm tra khớp cắn
- Điều chỉnh theo cảm nhận của bạn
- Làm răng sứ hoàn thiện, thử rồi gắn

Giai đoạn răng tạm rất đáng giá. Chỉnh trên răng tạm dễ hơn nhiều so với chỉnh khi đã có răng sứ.

{{caseBion|Phục hình toàn hàm từ phôi Zolid Bion}}

## Zirconia cho toàn hàm có tốt không?

- Một [tổng quan năm 2021](${pubmed(34006068)}) về phục hình toàn hàm zirconia nguyên khối trên implant cho thấy kết quả ngắn hạn tốt, ít biến chứng kỹ thuật. Dữ liệu dài hạn còn thiếu.
- Một [tổng quan năm 2017](${pubmed(28944367)}) ghi nhận tỉ lệ thất bại thấp, nhưng khoảng 15% bị mẻ lớp sứ đắp bên ngoài.

Điều này gợi ý rằng thiết kế nguyên khối, hoặc chỉ đắp sứ ở vùng ít chịu lực, có thể giảm chuyện mẻ sứ.

## Chọn dòng phôi

Nhịp dài cần độ bền cao, còn vùng răng cửa cần màu tự nhiên. Phôi nhiều lớp như Zolid Bion được hãng chỉ định cho cầu dài và có độ trong tăng dần về rìa cắn. Xem [so sánh các dòng Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Vệ sinh và theo dõi

- Làm sạch dưới cầu mỗi ngày bằng tăm nước, chỉ có đầu cứng, bàn chải kẽ
- Khám định kỳ đúng lịch bác sĩ hẹn
- Đeo máng bảo vệ khi được chỉ định
- Báo ngay khi thấy lung lay, cộm hoặc sứ mẻ

## Câu hỏi trước khi quyết định

- Những răng nào giữ lại được?
- Tôi đeo răng tạm bao lâu?
- Nếu một răng hỏng, phải tháo cả hàm không?
- Tổng chi phí gồm những gì, bảo trì mỗi năm ra sao?
- Tôi có thể xin ý kiến thứ hai không?

Với điều trị lớn như vậy, **xin ý kiến thứ hai là chuyện bình thường**.

## Nguồn tham khảo

- [Zirconia nguyên khối toàn hàm trên implant, Int J Oral Implantol 2021](${pubmed(34006068)})
- [Zirconia toàn hàm trên implant, Eur J Oral Implantol 2017](${pubmed(28944367)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "bao-hanh-rang-su",
    title: "Bảo hành răng sứ: đọc điều khoản thế nào cho đúng?",
    excerpt: "Bảo hành răng sứ do ai chịu trách nhiệm, thường gồm và không gồm những gì, cần giữ giấy tờ nào và cách yêu cầu bảo hành khi răng sứ bị mẻ, vỡ hoặc bung.",
    cover: "material",
    body: `
Con số "bảo hành 10 năm" chưa nói lên nhiều điều. Quan trọng hơn là **ai bảo hành, bảo hành cho lỗi gì và bạn phải làm gì để được nhận**.

## Ai là người bảo hành?

- **Phòng khám** chịu trách nhiệm về điều trị: mài răng, gắn răng, khớp cắn.
- **Labo** chịu trách nhiệm về chiếc răng sứ đã chế tác.
- **Hãng làm phôi** chịu trách nhiệm về vật liệu, thường làm việc với labo. Xem [bảo hành toàn cầu của phôi Zolid](/bai-viet/bao-hanh-toan-cau-phoi-zolid).

Với bệnh nhân, nơi liên hệ đầu tiên hầu như luôn là phòng khám đã gắn răng.

## Đọc phần nào trước?

| Mục | Câu cần trả lời |
| Thời hạn | Tính từ ngày gắn răng hay ngày xuất xưởng? |
| Phạm vi | Vỡ sứ, bung răng, đổi màu, hở viền: có những gì? |
| Loại trừ | Tai nạn, nghiến răng, cắn vật cứng có bị loại không? |
| Điều kiện | Có bắt buộc tái khám định kỳ không? |
| Chi phí | Làm lại răng có miễn phí công tháo, mài, gắn không? |
| Nơi thực hiện | Chuyển chỗ ở thì bảo hành ở đâu? |

## Những điều thường không được bảo hành

- Vỡ do va đập, tai nạn
- Dùng răng cắn vật cứng, mở nắp chai
- Tự sửa hoặc sửa ở nơi khác
- Sâu cùi răng, viêm nướu do vệ sinh kém
- Không tái khám theo lịch đã thoả thuận

Mỗi nơi một khác, nên hãy đọc đúng văn bản của phòng khám bạn chọn.

## "Bảo hành trọn đời" nghĩa là gì?

Hãy hỏi lại bằng văn bản: trọn đời của ai, gồm lỗi nào, có phí phát sinh không? Mão răng trung bình dùng 5 đến 15 năm theo [Cleveland Clinic](${CLINIC}). Lời hứa dài hơn nhiều so với con số này cần có điều khoản rõ ràng đi kèm.

{{material|Phôi Zolid HT+ White còn nguyên tên dòng sản phẩm}}

## Giấy tờ nên giữ

- Thẻ bảo hành và mã răng sứ
- Phiếu điều trị ghi vị trí răng, tên dòng phôi, labo
- Hoá đơn
- Phim chụp trước và sau khi làm
- Ảnh răng ngay sau khi gắn

Chụp lại tất cả và lưu trong điện thoại. Giấy thường thất lạc trước khi răng hỏng.

## Kiểm tra bảo hành của răng Ceramill

Nhập mã trên thẻ vào [ô tra cứu](/#tra-cuu). Kết quả cho biết dòng phôi, labo chế tác và thời hạn bảo hành do labo cung cấp. Hướng dẫn từng bước ở bài [kiểm tra răng sứ Ceramill chính hãng](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang).

Nên tra **ngay trong ngày gắn răng**. Nếu thông tin sai, phòng khám và labo sửa lúc này dễ hơn nhiều.

## Yêu cầu bảo hành thế nào?

- Giữ lại răng hoặc mảnh vỡ
- Chụp ảnh, ghi ngày xảy ra
- Gọi phòng khám, đọc mã răng sứ
- Mang giấy tờ theo khi đến khám
- Hỏi rõ phần nào miễn phí, phần nào phải trả
- Xin kết luận bằng văn bản nếu bị từ chối

Cách xử lý tạm thời khi răng hỏng có ở bài [răng sứ bị mẻ, vỡ hoặc rơi ra](/bai-viet/rang-su-bi-vo-me-roi-ra).

## Phòng khám đóng cửa thì sao?

Mã và thẻ vẫn cho biết labo và dòng phôi. Bạn có thể mang thông tin này đến phòng khám khác hoặc liên hệ labo để hỏi. Việc bảo hành có được tiếp tục hay không tuỳ điều khoản ban đầu, nên càng cần giữ giấy tờ.

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "chon-nha-khoa-lam-rang-su",
    title: "Chọn nha khoa làm răng sứ: 10 điều cần kiểm tra",
    excerpt: "Danh sách 10 điều nên kiểm tra trước khi làm răng sứ: giấy phép, kế hoạch điều trị, vật liệu, labo, báo giá, bảo hành và dấu hiệu nên cân nhắc lại.",
    cover: "hq",
    body: `
Cùng một loại phôi, kết quả vẫn khác nhau tuỳ người làm. Vì vậy chọn đúng phòng khám quan trọng không kém chọn đúng loại sứ. Bạn có thể lưu danh sách này và mang theo khi đi tư vấn.

## 10 điều nên kiểm tra

- **Giấy phép.** Phòng khám có giấy phép hoạt động, bác sĩ có giấy phép hành nghề.
- **Người trực tiếp làm.** Hỏi rõ bác sĩ nào mài răng và gắn răng cho bạn.
- **Khám đầy đủ.** Có kiểm tra nướu, khớp cắn, chụp phim khi cần, trước khi báo giá.
- **Giải thích các lựa chọn.** Có nói đến cách ít xâm lấn hơn, kể cả việc không làm gì.
- **Nêu rủi ro.** Có nói về ê buốt, khả năng phải chữa tuỷ và việc phải thay về sau.
- **Tên vật liệu cụ thể.** Ghi rõ hãng và dòng, không chỉ ghi "toàn sứ cao cấp".
- **Labo.** Biết răng được làm ở đâu.
- **Báo giá trọn kế hoạch.** Gồm cả răng tạm, chữa tuỷ nếu có, tái khám.
- **Bảo hành bằng văn bản.** Xem [cách đọc điều khoản](/bai-viet/bao-hanh-rang-su).
- **Cho thử răng.** Bạn được xem và góp ý trước khi gắn vĩnh viễn.

## Dấu hiệu nên cân nhắc lại

| Bạn nghe thấy | Vì sao nên hỏi kỹ |
| "Hôm nay cọc mới có giá này" | Tạo áp lực, bạn không có thời gian nghĩ |
| "Bọc cả hàm cho đều luôn" | Có thể mài nhiều răng khoẻ không cần thiết |
| "Lấy tuỷ hết cho khỏi ê" | Răng khoẻ thường không cần lấy tuỷ |
| "Không mài, không đau, dùng vĩnh viễn" | Không điều trị nào chắc chắn như vậy |
| "Loại nào cũng như nhau" | Các dòng sứ có thông số khác nhau |

Gặp một dấu hiệu chưa có nghĩa là nơi đó làm kém. Nhưng bạn nên hỏi thêm và đừng quyết định ngay.

## Đọc đánh giá trên mạng thế nào?

- Đọc cả đánh giá trung bình và thấp, xem phòng khám phản hồi ra sao.
- Ưu tiên chia sẻ sau **vài năm sử dụng**, không chỉ ngay sau khi gắn.
- Ảnh trước và sau có thể khác nhau về ánh sáng, góc chụp.
- Hỏi người quen đã làm ở đó nếu có thể.

{{hq|Nhà máy của Amann Girrbach tại châu Âu}}

## Câu hỏi nên mang theo

- Răng này có bắt buộc phải bọc không?
- Tôi dùng dòng phôi nào, vì sao hợp với răng của tôi?
- Phải mài bao nhiêu, có giữ được tuỷ không?
- Tổng chi phí và số buổi hẹn là bao nhiêu?
- Nếu không ưng màu hoặc hình dáng thì xử lý thế nào?
- Khi nào tôi nhận thẻ và mã?

## So sánh hai báo giá

Đặt hai bản cạnh nhau và so **cùng một dòng phôi, cùng phạm vi điều trị**. Giá thấp hơn có thể do chưa gồm răng tạm hay chữa nướu. Xem [cách đọc báo giá răng sứ](/bai-viet/rang-su-ceramill-gia-bao-nhieu).

## Sau khi làm xong

Trước khi ra về, hãy kiểm tra khớp cắn, nhận phiếu ghi vật liệu và [tra mã răng sứ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang). Đặt luôn lịch tái khám đầu tiên.

## Có nên làm răng ở xa nhà?

Có thể, nhưng hãy tính đến việc quay lại chỉnh khớp cắn, tái khám và bảo hành. Nếu làm nhiều răng, chọn nơi bạn đến được dễ dàng sẽ đỡ vất vả hơn về lâu dài.
`,
  },
  {
    slug: "rang-su-zirconia-la-gi",
    title: "Răng sứ zirconia là gì? Phân biệt 3Y, 4Y và 5Y",
    excerpt: "Zirconia nha khoa có nhiều thế hệ: 3Y bền nhất, 5Y trong nhất, 4Y ở giữa. Hiểu ký hiệu này để chọn đúng răng sứ cho răng cửa, răng hàm và cầu răng.",
    cover: "bion",
    body: `
**Răng sứ zirconia** làm từ zirconium dioxide, một loại gốm kỹ thuật màu trắng, rất cứng và không có kim loại dạng sườn. Trên bảng giá, nhiều loại răng cùng ghi "zirconia" nhưng khác nhau khá xa. Ký hiệu **3Y, 4Y, 5Y** giải thích vì sao.

## 3Y, 4Y, 5Y nghĩa là gì?

Chữ Y là yttria, chất được thêm vào để ổn định zirconia. Con số cho biết lượng yttria nhiều hay ít. Thêm yttria làm sứ trong hơn nhưng giảm độ bền.

| Loại | Độ bền | Độ trong | Thường dùng cho |
| 3Y | Cao nhất | Thấp nhất | Sườn, cầu dài, che màu |
| 4Y | Cao | Khá | Răng hàm, cầu răng, nhiều vị trí |
| 5Y | Thấp hơn | Cao nhất | Răng cửa, cầu ngắn |

## Nghiên cứu độc lập cho thấy gì?

Một [tổng quan năm 2026](${pubmed(40738693)}) ghi nhận độ bền trung bình khoảng 803 MPa với 4Y và 570 MPa với 5Y. Các tác giả ủng hộ dùng 4Y cho cầu 3 đơn vị, còn 5Y cho cầu 3 đơn vị ở vùng răng cửa.

Số liệu này có thể khác số của từng hãng, vì mỗi nghiên cứu dùng mẫu và cách đo riêng.

## Phôi nhiều lớp là gì?

Phôi nhiều lớp có màu, hoặc cả độ trong, thay đổi từ cổ răng đến rìa cắn. Có hai kiểu:

- **Cùng một loại zirconia**, chỉ chuyển màu
- **Ghép hai loại**, ví dụ 4Y ở thân và 5Y ở rìa cắn, để vừa bền vừa trong

## Ceramill Zolid thuộc nhóm nào?

| Dòng | Loại zirconia |
| Zolid ZI | 3Y |
| Zolid HT+ White, HT+ Preshades | 4Y |
| Zolid DRS | 4Y nhiều lớp |
| Zolid Lunaris | Nhiều lớp, 3Y và 4Y |
| Zolid Bion | Nhiều lớp, 4Y và 5Y |
| Zolid FX Multilayer | 5Y |

Thông tin theo [danh mục của Amann Girrbach](${MAKER}). Thông số chi tiết ở bài [so sánh 7 dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

{{bion|Phôi Zolid Bion}}

## Nguyên khối hay đắp sứ?

- **Nguyên khối:** cả chiếc răng phay từ một khối, ít mẻ hơn.
- **Đắp sứ:** sườn zirconia phủ thêm sứ bên ngoài. Có thể đẹp hơn ở ca khó, nhưng lớp sứ có thể mẻ.

Một [phân tích gộp năm 2023](${pubmed(37626273)}) cho thấy zirconia nguyên khối ít biến chứng hơn loại đắp sứ.

## Zirconia có an toàn không?

Zirconia được dùng rộng rãi trong nha khoa nhờ [tính tương hợp sinh học](${pubmed(27635794)}), và cả trong một số bộ phận y tế khác. Nó không chứa sườn hợp kim nên thường được cân nhắc cho người [dị ứng kim loại](/bai-viet/rang-su-chup-mri-di-ung-kim-loai).

## Zirconia có xuống cấp theo thời gian không?

Môi trường ẩm trong miệng có thể làm bề mặt zirconia biến đổi rất chậm. Mức độ tuỳ loại phôi, cách nung và độ bóng bề mặt. Vì vậy, nung đúng quy trình của hãng và đánh bóng tốt đều có ý nghĩa.

## Chọn nhanh theo vị trí

- **Răng cửa đơn lẻ:** loại trong, nhiều lớp
- **Răng hàm:** loại bền, nguyên khối
- **Cầu dài:** dòng được hãng chỉ định cho cầu dài
- **Cùi răng sẫm:** loại che màu tốt

Bác sĩ quyết định sau khi xem khớp cắn và cùi răng. Khi nhận tư vấn, hãy hỏi thêm một câu: "**Đây là zirconia loại mấy Y, dòng nào?**"

## Câu hỏi thường gặp

### Zirconia có phải là kim loại không?

Zirconium là nguyên tố kim loại, nhưng zirconia là oxit của nó, tức là một loại gốm. Răng zirconia không có sườn kim loại.

### Zirconia và kim cương nhân tạo có giống nhau không?

Đá zirconia làm trang sức cùng gốc hoá học nhưng có cấu trúc khác. Hai loại không dùng thay cho nhau.

### Zirconia có tốt hơn sứ thuỷ tinh không?

Tuỳ vị trí. Zirconia thường bền hơn, sứ thuỷ tinh thường trong hơn. Xem [các loại răng sứ hiện nay](/bai-viet/cac-loai-rang-su-hien-nay).

## Nguồn tham khảo

- [Độ bền của zirconia 4Y và 5Y, J Prosthodont Res 2026](${pubmed(40738693)})
- [Zirconia nguyên khối và đắp sứ, Clin Oral Investig 2023](${pubmed(37626273)})
- [Zirconia trong y sinh, Expert Rev Med Devices 2016](${pubmed(27635794)})
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "hut-thuoc-la-va-rang-su",
    title: "Hút thuốc lá ảnh hưởng thế nào đến răng sứ và implant?",
    excerpt: "Thuốc lá ít làm đổi màu răng sứ nhưng hại nướu, gây hôi miệng và tăng nguy cơ hỏng implant. Những điều người hút thuốc nên biết trước khi làm răng sứ.",
    cover: "caseBion",
    body: `
Người hút thuốc **vẫn làm răng sứ được**. Nhưng thuốc lá tác động đến phần giữ cho răng sứ bền: nướu và xương. Riêng với implant, rủi ro tăng lên rõ rệt.

## Răng sứ có bị ố vì khói thuốc không?

Sứ đánh bóng tốt khó ngấm màu. Nhưng nhựa thuốc vẫn bám lên mảng bám, cao răng và viền gắn. Răng thật bên cạnh cũng sẫm dần, khiến răng sứ trông lệch màu. Làm sạch tại nha khoa thường lấy được vết bám bề mặt.

## Thuốc lá hại nướu thế nào?

Hút thuốc là yếu tố nguy cơ của [bệnh nướu](${GUMS}). Nướu của người hút thuốc có thể **ít chảy máu hơn**, nên bệnh dễ bị bỏ qua. Khi nướu tụt, viền răng sứ lộ ra, răng thật bên dưới cũng dễ sâu hơn.

## Với implant thì sao?

- Một [phân tích gộp năm 2021](${pubmed(35056347)}) ghi nhận implant ở người hút thuốc dễ thất bại hơn rõ rệt so với người không hút (tỉ số chênh khoảng 2,4).
- Một [tổng quan năm 2024](${pubmed(39393606)}) cũng thấy hút thuốc có liên quan đến thất bại sớm, nhất là ở hàm trên.

[Cleveland Clinic](${IMPLANTS}) xếp người hút thuốc và thuốc lá điện tử vào nhóm kém phù hợp với implant. Điều này không có nghĩa là không thể làm, nhưng cần trao đổi kỹ.

| Điều trị | Mức cần thận trọng khi hút thuốc |
| Bọc răng sứ | Chủ yếu lo về nướu và vệ sinh |
| Cầu răng sứ | Nướu quanh trụ và dưới nhịp cầu |
| Implant | Cao nhất, vì cần xương lành quanh trụ |

## Thuốc lá điện tử có an toàn hơn không?

Đừng xem đó là lựa chọn an toàn cho nướu. Hãy khai với bác sĩ cả thuốc lá điện tử, thuốc lá nung nóng và nicotine dạng khác.

{{caseBion|Phục hình răng sứ từ phôi Zolid Bion}}

## Nên ngừng hút khi nào?

Tốt nhất là bỏ hẳn. Nếu chưa làm được, hãy hỏi bác sĩ cần ngừng bao lâu trước và sau thủ thuật. Sau nhổ răng hoặc phẫu thuật, hút thuốc sớm làm vết thương lâu lành và dễ đau hơn.

Bạn có thể nhờ bác sĩ gia đình tư vấn về thuốc hỗ trợ cai. Kết hợp thuốc và tư vấn thường hiệu quả hơn tự bỏ một mình.

## Chăm sóc nếu bạn chưa bỏ được

- Súc miệng bằng nước sau khi hút
- Chải răng 2 lần một ngày, [làm sạch kẽ](/bai-viet/chi-nha-khoa-tam-nuoc-ban-chai-ke) mỗi tối
- Lấy cao răng đúng hẹn, có thể dày hơn người khác
- Đi khám khi nướu tụt, răng lung lay hoặc [hôi miệng](/bai-viet/boc-rang-su-bi-hoi-mieng) kéo dài
- Tự xem niêm mạc miệng, vết loét quá hai tuần không lành cần được khám

## Hãy nói thật với bác sĩ

Số điếu mỗi ngày ảnh hưởng đến kế hoạch điều trị. Bác sĩ hỏi để chọn cách làm an toàn hơn, không phải để trách bạn. Nếu đang phân vân giữa các phương án, đọc [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

## Nguồn tham khảo

- [Hút thuốc và implant, Medicina 2021](${pubmed(35056347)})
- [Hút thuốc và thất bại sớm của implant, J Dent 2024](${pubmed(39393606)})
- [Cleveland Clinic, Dental Implants](${IMPLANTS})
- [Cleveland Clinic, Gum Disease](${GUMS})
`,
  },
  {
    slug: "cau-rang-dan-maryland",
    title: "Cầu răng dán (Maryland) là gì? Có cần mài răng không?",
    excerpt: "Cầu răng dán thay một răng mất mà mài rất ít hoặc không mài răng bên cạnh. Khi nào phù hợp, độ bền theo nghiên cứu, hạn chế và so sánh với cầu răng sứ.",
    cover: "caseDrs",
    body: `
**Cầu răng dán**, còn gọi là cầu Maryland, thay một răng mất bằng cách dán cánh sứ vào **mặt sau** của răng bên cạnh. Răng bên cạnh được mài rất ít, có khi không mài. Đây là lựa chọn đáng hỏi khi bạn mất một răng cửa mà các răng bên còn khoẻ.

## Khác cầu răng thông thường ở đâu?

| Tiêu chí | Cầu dán | Cầu răng sứ thông thường |
| Mài răng bên cạnh | Rất ít hoặc không | Mài quanh cả răng |
| Cách giữ | Keo dán | Mão ôm trọn răng trụ |
| Vị trí thường dùng | Răng cửa | Răng cửa và răng hàm |
| Sự cố hay gặp | Bung cánh dán | Sâu răng trụ, viêm tuỷ |
| Khi bung | Thường có thể dán lại | Có thể phải làm lại |

## Ai phù hợp?

- Mất một răng cửa, răng bên cạnh còn nguyên men
- Người trẻ, chưa đến lúc làm implant
- Không muốn hoặc chưa thể phẫu thuật
- Khớp cắn không đè mạnh lên răng thay thế

## Ai không phù hợp?

- Mất nhiều răng liền nhau
- Răng bên cạnh đã trám lớn hoặc mất nhiều men
- Khớp cắn sâu, [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong) mạnh
- Nướu đang viêm, răng trụ lung lay

Nếu răng bên cạnh vốn đã cần bọc, cầu răng thông thường có thể hợp lý hơn.

## Có bền không?

Một [tổng quan năm 2024](${pubmed(38706266)}) về cầu dán toàn sứ ghi nhận 76 đến 100% còn tồn tại sau 3 đến 10 năm, tuỳ nghiên cứu và vật liệu. **Bung keo** là sự cố hay gặp nhất, sau đó đến gãy sườn. Các tác giả cho rằng cần thêm nghiên cứu dài hạn.

## Một cánh hay hai cánh?

Cầu có thể dán vào một hoặc cả hai răng bên cạnh. Thiết kế một cánh để mỗi răng cử động tự nhiên và dễ làm sạch hơn. Bác sĩ chọn theo khớp cắn và vị trí răng.

{{caseDrs|Phục hình từ phôi Zolid DRS}}

## Quy trình gồm những gì?

- Kiểm tra răng trụ, nướu và khớp cắn
- Chỉnh men răng rất ít nếu cần
- Lấy dấu, chọn màu
- Labo chế tác răng và cánh dán
- Cô lập răng khô, xử lý bề mặt rồi dán

Bước dán quyết định phần lớn thành công. Răng phải khô và sạch trong suốt quá trình.

## Chăm sóc cầu răng dán

- Không cắn xé đồ cứng bằng răng thay thế
- Làm sạch dưới răng giả mỗi ngày bằng [chỉ có đầu cứng hoặc bàn chải kẽ](/bai-viet/chi-nha-khoa-tam-nuoc-ban-chai-ke)
- Khám lại đúng hẹn để kiểm tra keo
- Thấy cầu nhúc nhích, hãy đi khám ngay, đừng đợi rơi hẳn

Khi một cánh bung mà cầu vẫn đứng yên, răng bên dưới có thể sâu mà bạn không biết.

## Sau này đổi sang implant được không?

Thường được, nếu xương còn đủ. Vì răng bên cạnh ít bị mài, cầu dán giữ lại nhiều lựa chọn cho tương lai. Xem thêm [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

## Nguồn tham khảo

- [Cầu dán toàn sứ, J Appl Biomater Funct Mater 2024](${pubmed(38706266)})
`,
  },
  {
    slug: "rang-bi-mon-co-nen-boc-su",
    title: "Răng bị mòn có nên bọc sứ? Nguyên nhân và cách xử lý",
    excerpt: "Răng mòn do nghiến, axit hoặc chải sai cách. Cần tìm nguyên nhân trước khi phục hồi. Khi nào theo dõi, trám, dán sứ hay bọc sứ, và cách ngăn mòn thêm.",
    cover: "white",
    body: `
Răng mòn **không phải lúc nào cũng cần bọc sứ**. Việc đầu tiên là tìm ra vì sao răng mòn. Nếu nguyên nhân vẫn còn, phục hồi mới cũng sẽ mòn hoặc vỡ theo.

## Vì sao răng bị mòn?

| Nguyên nhân | Dấu hiệu thường thấy |
| [Nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong) | Mặt nhai phẳng, rìa răng cửa ngắn dần |
| Axit từ đồ ăn, nước uống | Răng bóng, mỏng, vàng hơn |
| Trào ngược dạ dày, nôn nhiều | Mòn mặt trong răng cửa trên |
| Chải răng quá mạnh | Khuyết hình chêm ở cổ răng |

Nhiều người có cùng lúc hai hoặc ba nguyên nhân.

## Khi nào chỉ cần theo dõi?

Khi mòn nhẹ, không ê, không ảnh hưởng ăn nhai. Bác sĩ có thể chụp ảnh hoặc quét răng để so sánh ở lần khám sau. Răng mòn một phần theo tuổi là điều bình thường.

## Khi nào nên phục hồi?

- Ê buốt kéo dài
- Răng ngắn đi rõ, cạnh sắc cắn vào môi, lưỡi
- Vỡ, mẻ lặp lại
- Khó nhai, hàm mỏi
- Lộ ngà răng, mòn nhanh

## Các cách phục hồi

| Cách | Phù hợp khi |
| Trám composite | Mòn nhẹ đến vừa, muốn giữ nhiều răng |
| [Trám sứ inlay, onlay](/bai-viet/tram-su-inlay-onlay) | Mòn mặt nhai răng hàm |
| Dán sứ | Rìa hoặc mặt răng cửa mòn, men còn đủ |
| Bọc răng sứ | Răng mất nhiều mô hoặc đã có phục hình lớn |

Một [tổng quan năm 2025](${pubmed(39875663)}) cho thấy phục hồi **ít xâm lấn** ở người mòn răng vừa đến nặng có kết quả tốt, trừ composite gián tiếp loại truyền thống ở răng sau. Sự cố hay gặp nhất là vỡ phục hình.

Vì vậy, bạn nên hỏi về các cách giữ răng trước khi đồng ý mài bọc nhiều răng.

{{white|Phôi Zolid HT+ White}}

## Mòn nhiều răng thì làm thế nào?

Khi cả hàm mòn, khớp cắn có thể thấp xuống. Bác sĩ thường thử chiều cao mới bằng răng tạm, máng hoặc composite trước. Khi bạn ăn nhai thoải mái mới làm phục hình lâu dài. Xem [phục hình răng sứ toàn hàm](/bai-viet/phuc-hinh-rang-su-toan-ham).

## Ngăn răng mòn thêm

- Hạn chế nước ngọt có ga, nước chanh, giấm. Nên uống nhanh, không nhấp suốt ngày.
- Súc miệng bằng nước sau khi ăn uống đồ chua.
- Không chải răng ngay sau khi nôn hoặc uống đồ chua, đợi một lúc.
- Dùng bàn chải mềm, lực nhẹ, kem có fluor.
- Khám tiêu hoá nếu hay ợ chua.
- Đeo máng nếu bác sĩ xác định bạn nghiến răng.

## Bọc sứ rồi răng có mòn nữa không?

Sứ mòn rất chậm, nhưng răng thật ở hàm đối diện và cổ răng vẫn có thể mòn. Răng sứ cần được đánh bóng kỹ và khớp cắn phải cân bằng. Hãy tiếp tục giữ các thói quen ở trên sau khi phục hồi.

## Nguồn tham khảo

- [Phục hồi ít xâm lấn cho răng mòn, Clin Oral Investig 2025](${pubmed(39875663)})
- [Cleveland Clinic, Bruxism](${BRUXISM})
`,
  },
  {
    slug: "rang-thua-tram-dan-su-hay-nieng",
    title: "Răng thưa nên trám, dán sứ, bọc sứ hay niềng?",
    excerpt: "So sánh bốn cách đóng khe răng thưa: trám composite, dán sứ veneer, bọc răng sứ và niềng răng. Mức mài răng, độ bền, chi phí và trường hợp phù hợp.",
    cover: "caseLunaris",
    body: `
Với khe thưa nhỏ và răng khoẻ, **trám thẩm mỹ hoặc dán sứ** thường đủ. Khe lớn hoặc nhiều khe thì niềng răng đáng cân nhắc hơn. Bọc sứ chỉ nên dùng khi răng vốn đã cần bọc vì lý do khác.

## Vì sao răng bị thưa?

- Răng nhỏ so với cung hàm
- Phanh môi bám thấp
- Mất răng, răng bên cạnh di chuyển
- Bệnh nướu làm răng xoè ra
- Thói quen đẩy lưỡi

Nếu khe **mới xuất hiện hoặc đang rộng ra**, hãy khám nướu trước. Đó có thể là dấu hiệu răng đang mất xương nâng đỡ.

## So sánh bốn cách

| Cách | Mài răng | Ưu điểm | Hạn chế |
| Trám composite | Rất ít hoặc không | Nhanh, sửa được | Dễ nhiễm màu, cần đánh bóng |
| Dán sứ veneer | Ít | Giữ màu tốt | Khó đảo ngược, chi phí cao hơn |
| Bọc răng sứ | Nhiều | Phù hợp răng hỏng lớn | Mất nhiều mô răng |
| Niềng răng | Không | Giữ nguyên răng thật | Lâu hơn, cần đeo duy trì |

## Mài bao nhiêu răng?

Trong [một nghiên cứu trên răng cửa](${pubmed(12070513)}), veneer lấy đi khoảng 3 đến 30% mô thân răng, còn mão toàn phần khoảng 63 đến 72%. Vì vậy, bọc một chiếc răng khoẻ chỉ để đóng khe là đánh đổi khá lớn.

## Trám hay dán sứ bền hơn?

Một [thử nghiệm năm 2024](${pubmed(39063806)}) trên người có nhiều khe thưa theo dõi hai năm:

- Trám composite còn tốt khoảng 93%
- Dán sứ còn tốt khoảng 95%

Khác biệt này không có ý nghĩa thống kê. Tuy nhiên, composite hay bị nhiễm màu và thô bề mặt hơn. Hai năm vẫn là thời gian ngắn, nên chưa nói được về kết quả lâu dài.

{{caseLunaris|Phục hình răng cửa từ phôi Zolid Lunaris}}

## Vì sao đóng khe lớn khó đẹp?

Trám hoặc dán sứ làm răng **rộng ra**. Nếu khe quá lớn, răng sẽ trông vuông và to. Bác sĩ có thể chia đều cho nhiều răng, hoặc niềng để thu hẹp khe trước rồi mới tạo hình.

Hãy xin xem mẫu thử trên miệng hoặc ảnh mô phỏng trước khi quyết định.

## Nếu đã chọn niềng

Khe thưa dễ mở lại sau khi tháo niềng, vì vậy hàm duy trì rất quan trọng. Xem thêm [niềng răng hay bọc răng sứ](/bai-viet/nieng-rang-hay-boc-rang-su).

## Vệ sinh sau khi đóng khe

- Dùng chỉ nha khoa mỗi ngày ở chân khe vừa đóng
- Kiểm tra chỉ có bị tưa hay mắc không, nếu có thì cần đánh bóng lại
- Không cắn móng tay, bút, vật cứng
- Tái khám để kiểm tra viền và màu

## Câu nên hỏi bác sĩ

- Vì sao răng tôi bị thưa, có cần chữa nướu không?
- Tôi có thể thử trám trước không?
- Răng sẽ rộng thêm bao nhiêu?
- Sau này muốn làm lại thì có mất thêm răng thật không?

Đang nghiêng về dán sứ? Đọc [dán sứ veneer hay bọc răng sứ](/bai-viet/dan-su-veneer-hay-boc-rang-su).

## Nguồn tham khảo

- [Composite và veneer sứ khi đóng khe thưa, Materials 2024](${pubmed(39063806)})
- [Lượng răng phải mài theo loại phục hình, J Prosthet Dent 2002](${pubmed(12070513)})
`,
  },
  {
    slug: "nieng-rang-hay-boc-rang-su",
    title: "Răng hô, lệch lạc: nên niềng răng hay bọc răng sứ?",
    excerpt: "Niềng răng di chuyển răng thật, bọc sứ chỉ đổi hình dáng bên ngoài. So sánh thời gian, mức xâm lấn, khi nào chọn cách nào và niềng khi đã có răng sứ.",
    cover: "hero",
    body: `
Hai cách này giải quyết hai vấn đề khác nhau. **Niềng răng đưa răng thật về đúng vị trí.** Bọc sứ thay hình dáng và màu bên ngoài, còn chân răng vẫn ở chỗ cũ. Răng khoẻ mà lệch hoặc hô thì niềng thường là hướng nên bàn trước.

## So sánh nhanh

| Tiêu chí | Niềng răng | Bọc răng sứ |
| Giải quyết | Vị trí răng, khớp cắn | Răng vỡ, hỏng, đổi màu |
| Mài răng | Không hoặc rất ít | Nhiều, không hoàn lại |
| Thời gian | Thường tính bằng tháng đến năm | Vài buổi hẹn |
| Sau điều trị | Đeo hàm duy trì | Có thể phải thay sau nhiều năm |
| Xương hàm hô | Có thể cần phối hợp phẫu thuật | Không giải quyết được |

## Vì sao không nên bọc sứ để "chữa hô" nhanh?

Muốn răng trông thụt vào, bác sĩ phải mài sâu phía trước. Điều này có thể:

- Đến gần tuỷ, dẫn đến phải chữa tuỷ
- Làm răng yếu và dễ gãy
- Tạo hình răng dày, khó làm sạch, nướu dễ viêm

Hô do xương hàm thì bọc sứ gần như không thay đổi được khuôn mặt.

## Khi nào bọc sứ hợp lý hơn?

- Răng lệch nhẹ và vốn đã vỡ, trám lớn hoặc chữa tuỷ
- Răng nhỏ, dị dạng cần tạo hình
- Bạn không thể niềng vì lý do sức khoẻ răng miệng và hiểu rõ đánh đổi

Lệch rất nhẹ có thể bàn đến [veneer](/bai-viet/dan-su-veneer-hay-boc-rang-su) để giữ nhiều răng hơn.

## Có thể kết hợp cả hai không?

Có, và thường nên theo thứ tự này:

- Chữa sâu răng, viêm nướu
- Niềng để răng về đúng chỗ
- Đeo duy trì cho răng ổn định
- Tẩy trắng nếu cần
- Làm răng sứ cho những răng thật sự cần

Khi răng đã thẳng, số răng phải làm sứ và lượng mài thường ít hơn.

{{hero|Phôi sứ trong máy phay tại labo}}

## Đã bọc răng sứ rồi có niềng được không?

Thường vẫn được, vì lực niềng tác động lên chân răng. Cần lưu ý:

- **Gắn mắc cài lên sứ** cần loại keo và cách xử lý bề mặt riêng. Một [nghiên cứu trong phòng thí nghiệm](${pubmed(39653669)}) cho thấy độ bám khác nhau giữa các loại keo.
- Bề mặt sứ có thể bị xước hoặc mẻ khi tháo mắc cài.
- Khay trong suốt là lựa chọn có thể hỏi thêm.
- **Cầu răng** nối các răng thành một khối nên không di chuyển riêng từng răng được. Có thể phải cắt cầu.
- Sau niềng, răng sứ cũ có thể không còn hợp khớp cắn và cần thay.

Hãy cho bác sĩ chỉnh nha biết mọi răng sứ, implant bạn đang có. Implant gắn chặt vào xương nên không di chuyển khi niềng.

## Lớn tuổi rồi có niềng được không?

Được, nếu nướu và xương khoẻ. Người lớn có thể cần chữa nướu trước và theo dõi kỹ hơn.

## Câu hỏi giúp bạn quyết định

- Vấn đề của tôi do răng hay do xương hàm?
- Nếu bọc sứ, phải mài bao nhiêu răng khoẻ?
- Nếu niềng, mất bao lâu và đeo duy trì thế nào?
- Mười năm nữa, mỗi cách sẽ cần làm lại những gì?

Nên khám với cả bác sĩ chỉnh nha và bác sĩ phục hình trước khi chọn. Nếu bạn còn trẻ, đọc thêm [bao nhiêu tuổi thì bọc răng sứ được](/bai-viet/bao-nhieu-tuoi-boc-rang-su-duoc).

## Nguồn tham khảo

- [Lượng răng phải mài theo loại phục hình, J Prosthet Dent 2002](${pubmed(12070513)})
- [Độ bám của mắc cài trên mão sứ, J Contemp Dent Pract 2024](${pubmed(39653669)})
`,
  },
  {
    slug: "rang-bi-nut-co-can-boc-su",
    title: "Răng bị nứt có cần bọc sứ không? Dấu hiệu và cách xử lý",
    excerpt: "Răng nứt hay đau nhói khi cắn rồi thả ra. Vết rạn men thường chỉ cần theo dõi, nứt sâu cần bọc để giữ răng. Cách nhận biết và khi nào phải nhổ.",
    cover: "zi",
    body: `
Nhiều vết rạn trên răng chỉ nằm ở lớp men và **không cần bọc**. Nhưng khi vết nứt ăn sâu và gây đau, bọc răng giúp ôm giữ các phần răng lại, giảm nguy cơ nứt thêm.

## Dấu hiệu răng bị nứt

- Đau nhói khi cắn, nhất là **lúc nhả ra**
- Ê với đồ lạnh, ngọt
- Đau lúc có lúc không, khó chỉ đúng răng nào
- Đau khi nhai vật cứng, nhỏ như hạt
- Nướu sưng ở một điểm cạnh răng

Vết nứt thường khó thấy trên phim. Bác sĩ có thể cho bạn cắn thử từng múi răng, chiếu đèn hoặc nhuộm màu để tìm.

## Các mức độ nứt

| Mức độ | Hướng thường được cân nhắc |
| Rạn men, không triệu chứng | Theo dõi |
| Vỡ một múi răng | Trám, onlay hoặc bọc |
| Nứt thân răng, tuỷ còn sống | Phục hình che phủ, theo dõi tuỷ |
| Nứt đến tuỷ | Chữa tuỷ rồi bọc |
| Nứt dọc chân răng, tách đôi | Thường phải nhổ |

## Nghiên cứu nói gì?

- Một [phân tích gộp năm 2024](${pubmed(38272437)}) cho biết răng nứt **không triệu chứng** có thể theo dõi mà chưa cần phục hồi.
- Với răng nứt có tuỷ viêm nhưng còn sống, trám không che múi răng làm tăng nguy cơ biến chứng tuỷ và mất răng so với bọc.
- Với răng nứt đã chữa tuỷ, các tác giả khuyến nghị mạnh việc bọc toàn phần.
- Một [phân tích gộp năm 2020](${pubmed(31797172)}) ước tính khoảng 84% răng nứt đã chữa tuỷ còn giữ được sau 5 năm. Túi nướu sâu cạnh vết nứt là dấu hiệu tiên lượng kém hơn.

{{zi|Phôi Zolid ZI}}

## Vì sao bác sĩ có thể cho đeo mão tạm trước?

Mão tạm ôm răng lại và giúp xem triệu chứng có giảm không. Nếu hết đau, có thể làm mão vĩnh viễn. Nếu vẫn đau, răng có thể cần chữa tuỷ. Cách này giúp tránh làm răng sứ xong lại phải khoan qua.

## Bọc rồi có chắc hết đau không?

Không chắc hoàn toàn. Vết nứt không liền lại như xương. Bọc giúp phân tán lực, nhưng nếu vết nứt đã đến tuỷ hoặc chân răng, răng vẫn có thể đau hoặc phải nhổ. Hãy hỏi trước về khả năng này và chi phí nếu xảy ra.

## Loại sứ nào phù hợp?

Răng nứt thường là răng hàm, chịu lực lớn. Zirconia nguyên khối hay được cân nhắc nhờ độ bền. Xem [zirconia 3Y, 4Y và 5Y](/bai-viet/rang-su-zirconia-la-gi). Khi răng còn nhiều mô tốt, [onlay che múi răng](/bai-viet/tram-su-inlay-onlay) cũng có thể phù hợp.

## Trong lúc chờ khám

- Nhai bên còn lại
- Tránh đồ cứng, quá nóng, quá lạnh
- Không tự thử cắn nhiều lần để "tìm chỗ đau"
- Đi khám ngay nếu sưng, sốt hoặc đau liên tục

## Phòng ngừa nứt răng

- Không nhai đá, xương, hạt cứng
- Đeo máng nếu [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong)
- Bảo vệ hàm khi chơi thể thao va chạm
- Hỏi bác sĩ về răng có miếng trám lớn, cũ, hoặc [đã lấy tuỷ](/bai-viet/boc-rang-su-cho-rang-da-lay-tuy) mà chưa bọc

## Nguồn tham khảo

- [Kết quả điều trị răng nứt, J Dent 2024](${pubmed(38272437)})
- [Răng nứt đã chữa tuỷ, Clin Oral Investig 2020](${pubmed(31797172)})
`,
  },
  {
    slug: "tram-su-inlay-onlay",
    title: "Trám sứ inlay, onlay là gì? Khi nào thay được bọc sứ?",
    excerpt: "Inlay và onlay là miếng sứ chế tác riêng, giữ lại nhiều răng thật hơn bọc sứ. So sánh với trám thường và mão sứ, độ bền sau 10 năm và ai phù hợp.",
    cover: "fx",
    body: `
**Inlay và onlay** là miếng phục hồi được làm tại labo rồi dán vào răng, giống một mảnh ghép vừa khít. Chúng nằm giữa trám thường và bọc răng sứ: bền và khít hơn miếng trám lớn, nhưng **ít mài răng hơn mão**.

## Phân biệt inlay, onlay và mão

| Loại | Che phần nào của răng |
| Inlay | Phần lõm giữa các múi răng |
| Onlay | Một hoặc nhiều múi răng |
| Overlay | Toàn bộ mặt nhai |
| Mão sứ | Ôm trọn thân răng |

Đi từ trên xuống, phần răng được che nhiều dần và lượng mài thường cũng tăng dần.

## Khi nào nên nghĩ đến inlay, onlay?

- Lỗ sâu hoặc miếng trám cũ lớn ở răng hàm
- Một hai múi răng yếu, phần còn lại vẫn tốt
- Còn đủ men quanh viền để dán chắc
- Bạn muốn giữ nhiều răng thật

## Khi nào nên bọc?

- Răng mất gần hết các thành
- Viền sâu dưới nướu, khó giữ khô khi dán
- Phải làm trụ cho cầu răng
- [Răng nứt](/bai-viet/rang-bi-nut-co-can-boc-su) cần được ôm giữ toàn bộ

## Bền đến đâu?

Một [phân tích gộp năm 2016](${pubmed(27287305)}) ghi nhận khoảng 91% inlay, onlay và overlay sứ còn tồn tại sau 10 năm. Nguyên nhân hỏng thường gặp nhất là **nứt, mẻ (4%)**, tiếp đến là vấn đề tuỷ (3%). Răng còn tuỷ sống cho kết quả tốt hơn răng đã chữa tuỷ.

Với răng sau đã chữa tuỷ, một [tổng quan năm 2024](${pubmed(37549135)}) thấy onlay che hết múi răng cho kết quả tốt trong ngắn và trung hạn.

{{fx|Phôi Zolid FX Multilayer}}

## So với trám composite trực tiếp

| Tiêu chí | Trám composite | Inlay, onlay sứ |
| Số buổi | Một | Thường hai |
| Chi phí | Thấp hơn | Cao hơn |
| Lỗ nhỏ | Phù hợp | Thường không cần |
| Lỗ lớn | Khó tạo hình, co khi đông cứng | Tạo hình tại labo, khít hơn |
| Sửa chữa | Dễ | Khó hơn |

Lỗ sâu nhỏ thì trám thường là đủ. Không cần chọn cách đắt hơn chỉ vì nghe tốt hơn.

## Làm bằng vật liệu gì?

Sứ thuỷ tinh được dùng nhiều vì dán tốt vào men răng. Zirconia và composite chế tác tại labo cũng có thể dùng. Bác sĩ chọn theo độ dày còn lại, lực nhai và khả năng dán. Xem [các loại răng sứ hiện nay](/bai-viet/cac-loai-rang-su-hien-nay).

## Quy trình

- Lấy bỏ sâu răng, miếng trám cũ
- Tạo hình lỗ, lấy dấu hoặc [quét kỹ thuật số](/bai-viet/lay-dau-rang-ky-thuat-so)
- Trám tạm
- Thử miếng sứ, dán và chỉnh khớp cắn

## Chăm sóc

Chải răng, dùng chỉ như răng thật. Đi khám khi thấy cộm, ê kéo dài hoặc chỉ nha khoa bị tưa ở viền. Người [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong) nên hỏi về máng bảo vệ.

## Câu hỏi đáng hỏi

Khi được khuyên bọc một răng hàm, bạn có thể hỏi: "**Răng này làm onlay được không, vì sao?**" Câu trả lời cho thấy bác sĩ đã cân nhắc việc giữ lại răng thật đến đâu.

## Nguồn tham khảo

- [Inlay, onlay, overlay sứ và composite, J Dent Res 2016](${pubmed(27287305)})
- [Răng chữa tuỷ được bọc hoặc làm onlay, Eur J Prosthodont Restor Dent 2024](${pubmed(37549135)})
`,
  },
  {
    slug: "chi-nha-khoa-tam-nuoc-ban-chai-ke",
    title: "Chỉ nha khoa, tăm nước, bàn chải kẽ: răng sứ dùng loại nào?",
    excerpt: "Cách chọn dụng cụ làm sạch kẽ cho răng bọc sứ, cầu răng và implant. Nghiên cứu nói gì, cách dùng đúng từng loại và lỗi thường gặp làm nướu chảy máu.",
    cover: "white",
    body: `
Bàn chải không vào được kẽ răng, trong khi viền răng sứ lại nằm đúng chỗ đó. Vì vậy, làm sạch kẽ mỗi ngày là việc quan trọng nhất để giữ răng sứ. **Dụng cụ tốt nhất là loại vừa với kẽ răng và bạn chịu dùng đều.**

## Chọn nhanh theo tình trạng răng

| Tình trạng | Nên thử trước |
| Răng khít, mão đơn | Chỉ nha khoa |
| Kẽ rộng, nướu tụt | Bàn chải kẽ đúng cỡ |
| Cầu răng sứ | Chỉ có đầu cứng, bàn chải kẽ |
| Implant | Bàn chải kẽ, chỉ to bản, tăm nước |
| Tay yếu, khó cầm chỉ | Tăm nước, cán giữ chỉ |

## Nghiên cứu nói gì?

Một [tổng quan Cochrane năm 2019](${pubmed(30968949)}) cho thấy dùng thêm chỉ nha khoa hoặc bàn chải kẽ **có thể** giảm viêm nướu hoặc mảng bám nhiều hơn chỉ chải răng. Với tăm nước và tăm làm sạch, bằng chứng còn ít và chưa thống nhất.

Độ chắc chắn chung ở mức thấp. Tuy vậy, đây là thói quen rẻ, ít rủi ro và vẫn được nha sĩ khuyên dùng.

## Dùng chỉ nha khoa với răng sứ

- Lấy khoảng 40 đến 50 cm chỉ, quấn vào hai ngón giữa.
- Đưa chỉ qua kẽ nhẹ nhàng, không giật mạnh xuống nướu.
- Ôm chỉ theo hình chữ C quanh từng răng, kéo lên xuống.
- Dùng đoạn chỉ sạch cho kẽ tiếp theo.

Dùng chỉ đúng cách **không làm bung răng sứ** đã gắn chắc. Nếu chỉ kéo răng nhúc nhích, răng đó đã lỏng từ trước và cần được khám.

Với răng tạm, hãy rút chỉ ra theo chiều ngang thay vì giật lên.

## Dùng bàn chải kẽ

- Chọn cỡ vừa khít nhẹ, không phải cố ép.
- Có thể cần hai cỡ khác nhau cho các kẽ khác nhau.
- Đẩy qua lại vài lần, không xoay mạnh.
- Rửa sạch, để khô và thay khi lông xoè.

Với implant, nên chọn loại lõi bọc nhựa để tránh làm xước bề mặt.

{{white|Phôi Zolid HT+ White}}

## Dùng tăm nước

- Bắt đầu ở áp lực thấp, dùng nước ấm.
- Đưa tia nước dọc viền nướu, dừng ngắn ở mỗi kẽ.
- Cúi xuống bồn, hé miệng cho nước chảy ra.

Tăm nước rửa trôi thức ăn tốt ở cầu răng và implant. Nhưng nó không thay hoàn toàn việc cọ sạch mảng bám.

## Làm sạch dưới cầu răng

Cầu răng dính liền nên chỉ không luồn từ trên xuống được. Hãy dùng chỉ có đầu cứng, luồn ngang dưới nhịp cầu rồi kéo qua lại. Bỏ qua chỗ này dễ gây [hôi miệng](/bai-viet/boc-rang-su-bi-hoi-mieng) và sâu răng trụ.

## Chảy máu khi dùng chỉ có nên ngừng không?

Thường là không. Nướu viêm nhẹ dễ chảy máu và hay giảm sau một đến hai tuần làm sạch đều. Hãy đi khám nếu máu chảy nhiều, kéo dài hơn hoặc kèm sưng, mủ. Người dùng thuốc chống đông nên hỏi bác sĩ.

## Còn nước súc miệng?

Nước súc miệng không thay được việc làm sạch kẽ. Loại chứa chlorhexidine dùng từ 4 tuần trở lên có thể **làm răng nhiễm màu**, theo một [tổng quan Cochrane năm 2017](${pubmed(28362061)}). Chỉ dùng theo chỉ định.

## Thứ tự buổi tối gợi ý

- Làm sạch kẽ
- Chải răng 2 phút với kem có fluor
- Nhổ bọt, hạn chế súc lại bằng nhiều nước
- Đeo máng hoặc hàm duy trì nếu có

Xem thêm [cách chăm sóc răng bọc sứ zirconia](/bai-viet/cham-soc-rang-boc-su-zirconia).

## Nguồn tham khảo

- [Dụng cụ làm sạch kẽ răng tại nhà, Cochrane 2019](${pubmed(30968949)})
- [Nước súc miệng chlorhexidine, Cochrane 2017](${pubmed(28362061)})
- [Cleveland Clinic, Gum Disease](${GUMS})
`,
  },
  {
    slug: "sau-rang-duoi-rang-su",
    title: "Răng đã bọc sứ có bị sâu không? Cách phát hiện sớm",
    excerpt: "Sứ không sâu nhưng răng thật bên dưới vẫn có thể sâu, nhất là ở viền mão. Vì sao khó nhận ra, dấu hiệu sớm, cách điều trị và phòng ngừa sâu dưới răng sứ.",
    cover: "caseDrs",
    body: `
**Có.** Sứ không bị sâu, nhưng phần răng thật bên trong và chân răng ở viền mão vẫn có thể sâu. Vi khuẩn thường đi vào từ **đường viền**, nơi răng sứ gặp răng thật.

## Vì sao răng dễ sâu ở viền?

- Mảng bám đọng ở sát nướu mà bàn chải bỏ sót
- Nướu tụt làm lộ chân răng, phần này mềm hơn men răng
- Viền mão không khít hoặc xi măng bị mòn theo thời gian
- Khô miệng, ăn ngọt thường xuyên
- Dưới nhịp cầu răng không được làm sạch

## Chuyện này có thường gặp không?

Một [tổng quan về cầu răng có nhịp vươn](${pubmed(15533127)}) ghi nhận khoảng 9% răng trụ bị sâu sau 10 năm. Con số thay đổi theo từng loại phục hình và cách chăm sóc, nhưng cho thấy đây là rủi ro có thật chứ không hiếm.

## Vì sao khó nhận ra?

Mão che kín phần răng bên trong. Nếu răng đã chữa tuỷ, bạn **không còn cảm giác đau** để báo động. Trên phim X-quang, lớp sứ hoặc kim loại cũng che một phần răng. Vì vậy sâu có thể khá lớn mới được phát hiện.

## Dấu hiệu sớm

- Chỉ nha khoa bị tưa hoặc mắc ở cùng một chỗ
- [Mùi hôi](/bai-viet/boc-rang-su-bi-hoi-mieng) hoặc vị lạ ở một răng
- Ê với đồ ngọt, lạnh ở răng còn tuỷ
- Vùng nâu, đen sát viền, xem [phân biệt đen viền nướu](/bai-viet/den-vien-nuou-khi-boc-rang-su)
- Mão hơi lung lay

{{caseDrs|Phục hình từ phôi Zolid DRS}}

## Điều trị thế nào?

| Mức độ | Hướng thường gặp |
| Mới chớm ở viền, dễ tiếp cận | Fluor, trám viền, theo dõi |
| Sâu lan vào dưới mão | Tháo mão, chữa sâu, làm mão mới |
| Sâu đến tuỷ | Chữa tuỷ, đắp cùi rồi bọc lại |
| Sâu quá sâu dưới nướu | Có thể phải nhổ răng |

Mão cũ thường không dùng lại được sau khi tháo. Xem [khi nào cần thay răng sứ cũ](/bai-viet/khi-nao-can-thay-rang-su).

## Phòng ngừa

- Chải sát viền nướu 2 lần một ngày với kem có fluor
- [Làm sạch kẽ răng](/bai-viet/chi-nha-khoa-tam-nuoc-ban-chai-ke) mỗi ngày
- Giảm số lần ăn vặt đồ ngọt, không chỉ giảm lượng
- Uống đủ nước, báo bác sĩ nếu hay khô miệng
- Khám định kỳ và chụp phim khi bác sĩ đề nghị

Người có nguy cơ cao có thể được khuyên dùng kem đánh răng hoặc gel fluor nồng độ cao hơn. Loại này cần theo chỉ định.

## Câu hỏi thường gặp

### Răng sứ khít thì có hết lo sâu không?

Không. Viền khít làm giảm nguy cơ, nhưng mảng bám ở chân răng vẫn gây sâu nếu không được làm sạch.

### Răng đã lấy tuỷ còn sâu được không?

Có. Lấy tuỷ làm mất cảm giác, không làm răng miễn nhiễm với sâu. Vì không đau nên càng cần khám định kỳ.

## Nguồn tham khảo

- [Biến chứng của cầu răng có nhịp vươn, Clin Oral Implants Res 2004](${pubmed(15533127)})
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "rang-nhiem-tetracycline-fluor-co-nen-boc-su",
    title: "Răng nhiễm tetracycline, nhiễm fluor có cần bọc sứ?",
    excerpt: "Răng nhiễm màu kháng sinh hoặc fluor không phải lúc nào cũng cần bọc sứ. Thứ tự nên thử: tẩy trắng, xâm nhập nhựa, dán sứ, và cách chọn sứ che màu.",
    cover: "zi",
    body: `
Răng nhiễm màu từ bên trong khó xử lý hơn răng ố vì trà, cà phê. Dù vậy, **bọc sứ không phải bước đầu tiên**. Nhiều trường hợp nên thử cách giữ răng thật trước, rồi mới bàn đến sứ.

## Phân biệt hai loại nhiễm màu

| Đặc điểm | Nhiễm tetracycline | Nhiễm fluor |
| Nguyên nhân | Dùng nhóm kháng sinh này khi răng đang hình thành | Nhận quá nhiều fluor khi còn nhỏ |
| Màu | Vàng, nâu, xám, có thể thành dải ngang | Đốm trắng đục, nâu, có khi rỗ men |
| Vị trí màu | Sâu trong ngà răng | Chủ yếu ở men răng |

Đốm trắng hoặc nâu còn có thể do sâu răng sớm hay rối loạn men. Bạn cần được khám để xác định đúng.

## Răng nhiễm tetracycline: thử gì trước?

Một [bài tổng quan năm 2021](${pubmed(34172864)}) đề xuất **tẩy trắng là lựa chọn đầu tiên** cần cân nhắc. Lý do là tẩy trắng giữ mô răng, chi phí thấp hơn và giúp kết quả veneer hoặc mão sau này đẹp hơn nếu vẫn cần.

Điều cần biết trước:

- Thời gian tẩy lâu hơn nhiều so với răng ố thông thường
- Màu xám và dải sẫm khó sáng đều
- Răng có thể ê, đôi khi phải ngừng
- Kết quả có thể chỉ cải thiện, không trắng hoàn toàn

## Răng nhiễm fluor: có những cách nào?

Một [tổng quan năm 2019](${pubmed(31742127)}) so sánh các cách ít xâm lấn. Kết quả nghiêng về **xâm nhập nhựa** (resin infiltration), có thể kết hợp tẩy trắng. Mài vi thể cho cải thiện thẩm mỹ kém hơn tẩy trắng.

Những cách này phù hợp với mức nhẹ đến vừa. Răng rỗ men nặng thường cần trám hoặc phục hình.

## Khi nào nghĩ đến sứ?

- Đã thử cách ít xâm lấn mà chưa đạt
- Men răng rỗ, vỡ nhiều
- Răng đã có miếng trám lớn
- Bạn hiểu và chấp nhận việc mài răng không hoàn lại

{{zi|Phôi Zolid ZI, độ trong 35%}}

## Dán sứ hay bọc sứ?

[Veneer](/bai-viet/dan-su-veneer-hay-boc-rang-su) giữ nhiều răng hơn, nhưng lớp mỏng khó che nền sẫm. Muốn che tốt, bác sĩ có thể phải mài sâu hơn, dùng sứ đục hơn hoặc thêm lớp che màu. Bọc sứ che tốt hơn nhưng mất nhiều mô răng hơn.

## Chọn sứ cho nền răng sẫm

Sứ càng trong, màu nền càng dễ lộ. Trong Ceramill Zolid, ZI có độ trong thấp nhất, 35%, nên che màu tốt. Các dòng nhiều lớp có độ trong khoảng 45 đến 49%, xem [bảng so sánh](/bai-viet/cac-dong-rang-su-ceramill-zolid).

Khi so màu, hãy yêu cầu bác sĩ **ghi lại cả màu cùi răng sau khi mài**, không chỉ màu răng mong muốn. Labo cần thông tin này để chọn phôi.

## Làm mấy răng?

Chỉ làm vài răng cửa thì các răng còn lại vẫn sẫm và dễ lộ khác biệt. Hãy xem kế hoạch trên ảnh cười toàn hàm. Tẩy trắng các răng không làm sứ có thể giúp giảm chênh lệch.

## Phòng ngừa cho trẻ em

- Dùng lượng kem đánh răng đúng theo tuổi, nhắc trẻ nhổ ra
- Không tự cho trẻ uống thêm fluor
- Báo bác sĩ tuổi của trẻ hoặc việc mang thai khi được kê kháng sinh

## Nguồn tham khảo

- [Tẩy trắng răng nhiễm tetracycline, Br Dent J 2021](${pubmed(34172864)})
- [Điều trị răng nhiễm fluor, J Family Med Prim Care 2019](${pubmed(31742127)})
`,
  },
  {
    slug: "lay-cao-rang-khi-co-rang-su",
    title: "Có răng sứ lấy cao răng được không? Có làm hỏng sứ?",
    excerpt: "Người có răng sứ vẫn nên lấy cao răng định kỳ. Cần báo trước để nha sĩ chọn đầu lấy cao phù hợp, vì máy siêu âm dùng sai cách có thể làm mẻ viền sứ.",
    cover: "white",
    body: `
**Nên lấy.** Cao răng vẫn hình thành ở viền răng sứ và kẽ răng. Bỏ lấy cao răng vì sợ hỏng sứ thường gây hại nhiều hơn, vì nướu viêm và răng thật bên dưới bị đe doạ.

## Máy lấy cao có làm hỏng răng sứ không?

Có thể, nếu dùng sai cách. Một [nghiên cứu trong phòng thí nghiệm](${pubmed(34820725)}) mô phỏng việc dùng máy siêu âm nhiều lần quanh mão răng. Kết quả cho thấy:

- Có vết nứt ở viền trên phần lớn vật liệu làm mão
- Mão **sứ kim loại** có viền sứ hẹp bị mẻ nhiều nhất

Đây là thử nghiệm trên mẫu, không phải trên người, nên không có nghĩa là lần lấy cao nào cũng gây hại. Nhưng nó cho thấy vì sao cần **báo trước** vị trí răng sứ.

## Nói gì trước khi lấy cao?

- Răng nào là răng sứ, veneer, implant, miếng trám lớn
- Răng làm từ khi nào, vật liệu gì nếu biết
- Răng nào đang ê, lung lay hoặc từng bị mẻ
- Thuốc chống đông, bệnh nền đang có

## Nha sĩ có thể làm khác đi thế nào?

| Vị trí | Cách thường được cân nhắc |
| Viền răng sứ | Công suất thấp, tránh tì trực tiếp vào mép sứ |
| Bề mặt sứ | Dụng cụ mềm, chổi và bột đánh bóng mịn |
| Quanh implant | Đầu chuyên dụng bằng nhựa hoặc titan |
| Vết bám màu | Thổi bột mịn phù hợp |

## Bao lâu nên lấy một lần?

Nhiều người được hẹn mỗi 6 tháng. Khoảng cách thật sự nên tuỳ nguy cơ: người có bệnh nướu, [hút thuốc](/bai-viet/hut-thuoc-la-va-rang-su), [tiểu đường](/bai-viet/tieu-duong-lam-rang-su) hoặc có nhiều phục hình có thể cần dày hơn.

{{white|Phôi Zolid HT+ White}}

## Lấy cao xong thấy ê, răng thưa hơn?

Ê vài ngày là chuyện hay gặp. Kẽ răng trông thưa hơn vì cao răng từng lấp chỗ đó, hoặc nướu hết sưng nên gọn lại. Lấy cao đúng cách không làm răng thưa ra.

Hãy gọi lại phòng khám nếu bạn thấy cạnh sắc, viền răng sứ mẻ hoặc răng sứ lung lay sau khi lấy cao.

## Tự cạo cao răng tại nhà được không?

Không nên. Dụng cụ kim loại có thể làm xước sứ, rách nướu và đẩy vi khuẩn xuống sâu hơn. Mảng bám mềm thì bạn tự làm sạch được, còn cao răng đã cứng cần nha sĩ.

## Giữ răng ít cao hơn

- Chải kỹ mặt trong răng cửa dưới và mặt ngoài răng hàm trên, nơi cao răng hay đọng
- [Làm sạch kẽ](/bai-viet/chi-nha-khoa-tam-nuoc-ban-chai-ke) mỗi tối
- Thay bàn chải khoảng 3 tháng một lần, hoặc khi lông xoè

## Sau khi lấy cao, nên hỏi gì?

- Viền răng sứ có còn khít không?
- Nướu có túi sâu hoặc chảy máu ở đâu?
- Có vùng nào tôi hay bỏ sót khi chải răng?

Buổi lấy cao cũng là dịp tốt để phát hiện sớm [sâu răng dưới răng sứ](/bai-viet/sau-rang-duoi-rang-su).

## Nguồn tham khảo

- [Tác động của máy siêu âm lên mão răng, Clin Oral Investig 2022](${pubmed(34820725)})
- [Cleveland Clinic, Gum Disease](${GUMS})
`,
  },
  {
    slug: "sau-khi-boc-rang-su-nen-an-gi",
    title: "Mới bọc răng sứ nên ăn gì, kiêng gì trong tuần đầu?",
    excerpt: "Gợi ý món ăn theo từng giai đoạn: khi còn tê, khi đeo răng tạm và sau khi gắn răng sứ. Những món nên tránh, vì sao, và khi nào ăn uống lại bình thường.",
    cover: "caseLunaris",
    body: `
Với răng sứ đã gắn vĩnh viễn, bạn thường ăn uống lại bình thường khá sớm. Giai đoạn cần kiêng nhiều nhất là khi còn **đeo răng tạm**, và vài giờ đầu khi thuốc tê chưa hết.

## Theo từng giai đoạn

| Thời điểm | Nên | Tránh |
| Còn tê | Đợi hết tê, uống nước mát | Ăn nhai, đồ nóng |
| Ngày đầu | Đồ mềm, ấm vừa | Đồ quá nóng, quá lạnh |
| Khi đeo răng tạm | Nhai bên kia, cắt nhỏ | Đồ dính, dai, cứng |
| Vài ngày sau khi gắn | Tăng dần độ cứng | Cắn thử vật cứng để kiểm tra |
| Về lâu dài | Ăn đa dạng | Nhai đá, xương, mở nắp bằng răng |

## Vì sao phải đợi hết tê?

Khi còn tê, bạn không cảm nhận được nóng và đau. Rất dễ cắn vào môi, lưỡi hoặc bị bỏng. Thuốc tê thường hết sau vài giờ.

## Món dễ ăn trong vài ngày đầu

- Cháo, súp để ấm
- Trứng, đậu phụ, cá mềm
- Cơm mềm, bún, phở để bớt nóng
- Chuối, bơ, đu đủ
- Sữa chua không quá lạnh

Ưu tiên món đủ đạm để bạn không bị mệt, nhất là khi vừa chữa nướu hoặc nhổ răng.

## Món nên hạn chế khi đeo răng tạm

- Kẹo dẻo, kẹo cao su, xôi, bánh dính
- Bánh mì vỏ cứng, thịt dai, khô bò
- Hạt cứng, đá viên, xương, sụn
- Ngô, táo, ổi cắn nguyên quả: hãy cắt nhỏ

Răng tạm gắn bằng xi măng yếu để tháo ra được, nên đồ dính dễ kéo bung. Xem [răng tạm dùng để làm gì](/bai-viet/rang-tam-khi-boc-rang-su).

{{caseLunaris|Mão sứ răng cửa từ phôi Zolid Lunaris}}

## Cà phê, trà, nước ngọt có làm ố răng sứ?

Răng sứ đánh bóng tốt khó bám màu, nhưng **răng tạm bằng nhựa dễ ố hơn**. Răng thật bên cạnh cũng có thể ngả màu. Nên súc miệng bằng nước sau khi uống.

Nước ngọt và đồ chua không làm sứ bị sâu, nhưng có thể làm hỏng răng thật ở viền mão. Hạn chế nhấp nhiều lần trong ngày.

## Uống rượu bia được không?

Nên tránh khi đang dùng thuốc giảm đau, kháng sinh hoặc vừa làm thủ thuật có chảy máu. Hãy hỏi bác sĩ về loại thuốc bạn dùng.

## Ăn mà thấy cộm hoặc ê thì sao?

- **Cộm, chạm trước các răng khác:** đi chỉnh khớp cắn, đừng chờ "quen dần".
- **Ê nhẹ với nóng lạnh:** thường giảm dần, xem [ê buốt bao lâu thì hết](/bai-viet/rang-boc-su-bi-e-buot).
- **Đau khi cắn không giảm:** cần khám lại.
- **Thức ăn hay mắc một chỗ:** báo bác sĩ kiểm tra kẽ răng.

## Bao lâu thì ăn uống bình thường?

Nhiều người ăn thoải mái sau vài ngày kể từ khi gắn vĩnh viễn, nếu không cộm và không đau. Làm nhiều răng hoặc thay đổi khớp cắn có thể cần vài tuần để quen.

## Thói quen nên bỏ hẳn

- Cắn bút, móng tay, chỉ may
- Dùng răng xé túi, mở nắp chai
- Nhai đá

Những thói quen này gây mẻ cả răng sứ lẫn răng thật. Nếu lỡ bị mẻ, đọc [cách xử lý](/bai-viet/rang-su-bi-vo-me-roi-ra).

## Nguồn tham khảo

- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "rang-tam-khi-boc-rang-su",
    title: "Răng tạm khi bọc răng sứ: để làm gì, đeo bao lâu?",
    excerpt: "Răng tạm bảo vệ cùi răng, giữ chỗ và giúp thử hình dáng trước khi có răng sứ. Cách chăm sóc, phải làm gì khi răng tạm rơi và đeo quá lâu có sao không.",
    cover: "caseFx",
    body: `
Răng tạm là chiếc răng bằng nhựa gắn lên cùi răng trong thời gian chờ răng sứ. Nó không chỉ để đỡ xấu. **Răng tạm bảo vệ răng đã mài và giữ mọi thứ đúng vị trí**, để răng sứ gắn vào vừa khít.

## Răng tạm làm được những gì?

- Che ngà răng, giảm ê buốt
- Giữ răng bên cạnh và răng đối diện không di chuyển
- Giữ dáng nướu quanh răng
- Giúp bạn ăn nói, giao tiếp bình thường
- Cho bạn **thử hình dáng, chiều dài** trước khi làm răng sứ

Vai trò cuối cùng rất quan trọng khi làm nhiều răng cửa hoặc [toàn hàm](/bai-viet/phuc-hinh-rang-su-toan-ham).

## Đeo bao lâu?

| Trường hợp | Thời gian thường gặp |
| Một răng đơn giản | Vài ngày đến khoảng hai tuần |
| Chờ nướu lành hoặc chữa tuỷ | Vài tuần |
| Thử khớp cắn, toàn hàm | Có thể vài tháng, dùng loại bền hơn |

Răng tạm dài ngày thường được làm bằng máy phay hoặc in 3D. Một [tổng quan năm 2022](${pubmed(35808735)}) cho thấy vật liệu in 3D có độ bền cơ học tốt hơn trong các thử nghiệm, nhưng một số tính chất khác kém hơn vật liệu phay và vật liệu thông thường.

## Đeo quá lâu có sao không?

Có thể có vấn đề. Xi măng tạm mòn dần, nước bọt và vi khuẩn lọt vào làm răng ê hoặc sâu. Răng tạm cũng dễ nứt và ố màu. Nếu bạn phải hoãn hẹn, hãy báo phòng khám để kiểm tra và gắn lại.

{{caseFx|Mão sứ từ phôi Zolid FX Multilayer}}

## Chăm sóc răng tạm

- Nhai bên còn lại, tránh đồ dính và cứng, xem [nên ăn gì](/bai-viet/sau-khi-boc-rang-su-nen-an-gi)
- Vẫn chải răng nhẹ nhàng, đừng bỏ qua vì sợ rơi
- Dùng chỉ nha khoa và **rút ra theo chiều ngang**
- Hạn chế cà phê, trà đậm, nghệ vì nhựa dễ ố

Nướu sạch và khoẻ vào ngày gắn răng giúp bước gắn thuận lợi hơn.

## Răng tạm rơi ra thì làm sao?

- Giữ lại răng, rửa sạch
- Gọi phòng khám để hẹn gắn lại sớm
- Tránh nhai và tránh đồ nóng lạnh ở bên đó
- Không dùng keo dán gia dụng
- Không đeo răng lỏng khi ngủ

Đừng để cùi răng trần nhiều ngày. Răng có thể dịch chuyển nhẹ và răng sứ làm xong **không còn vừa**.

## Răng tạm không đẹp có đáng lo?

Màu và độ bóng của răng tạm không phản ánh răng sứ cuối cùng. Nhưng hãy góp ý về chiều dài, độ dày, cách phát âm. Nói rõ điều bạn thích và chưa thích để labo điều chỉnh. Chụp ảnh khi cười và khi nói chuyện cũng rất hữu ích.

## Khi nào cần gọi bác sĩ?

- Đau nhói tăng dần hoặc đau về đêm
- Cắn thấy cộm
- Nướu sưng, chảy máu nhiều
- Răng tạm nứt hoặc có cạnh sắc

## Có thể không đeo răng tạm không?

Trong vài trường hợp như dán sứ mài rất ít hoặc làm răng trong ngày, bác sĩ có thể không cần răng tạm. Với mão thông thường, đeo răng tạm gần như luôn được khuyên. Xem đầy đủ [quy trình bọc răng sứ](/bai-viet/quy-trinh-boc-rang-su).

## Nguồn tham khảo

- [Vật liệu làm răng tạm in 3D và phay, Polymers 2022](${pubmed(35808735)})
- [Cleveland Clinic, Dental Crowns](${CLINIC})
`,
  },
  {
    slug: "nho-rang-bao-lau-thi-lam-cau-rang-su",
    title: "Nhổ răng bao lâu thì làm cầu răng sứ hoặc implant?",
    excerpt: "Sau nhổ răng, nướu và xương cần thời gian ổn định trước khi làm cầu răng sứ. Mốc thời gian thường gặp, ghép xương ổ răng và răng tạm trong lúc chờ.",
    cover: "caseBion",
    body: `
Với cầu răng sứ, bác sĩ thường chờ **khoảng vài tuần đến vài tháng** để nướu và xương ổn định hình dáng. Với implant, thời gian chờ tuỳ kế hoạch: có ca đặt ngay, có ca phải chờ nhiều tháng. Trong lúc đó bạn thường vẫn có răng tạm để dùng.

## Vì sao phải chờ?

Sau nhổ răng, ổ răng lành dần và **xương tiêu bớt**, nhất là ở mặt ngoài. Nướu cũng thay đổi theo. Nếu gắn cầu răng vĩnh viễn quá sớm, sau này có thể hở khe dưới răng giả, vừa khó làm sạch vừa kém đẹp ở răng cửa.

## Mốc thời gian thường gặp

| Thời điểm | Điều diễn ra |
| Tuần đầu | Cục máu đông bảo vệ ổ răng, nướu bắt đầu khép |
| 2 đến 6 tuần | Nướu lành bề mặt |
| 2 đến 3 tháng | Hình dáng nướu, xương ổn định hơn |
| Khoảng 6 tháng | Xương trưởng thành hơn |

Đây là mốc tham khảo. Nhổ khó, nhiễm trùng, [hút thuốc](/bai-viet/hut-thuoc-la-va-rang-su) hoặc [tiểu đường](/bai-viet/tieu-duong-lam-rang-su) có thể làm chậm hơn.

## Ghép xương ổ răng là gì?

Bác sĩ đặt vật liệu ghép vào ổ răng ngay sau khi nhổ để **giảm tiêu xương**. Một [tổng quan Cochrane năm 2021](${pubmed(33899930)}) cho biết cách này có thể giảm thay đổi chiều cao và chiều rộng xương sau 6 tháng, nhưng bằng chứng còn rất không chắc chắn. Chưa thấy vật liệu ghép nào tốt hơn hẳn.

Không phải ai cũng cần ghép. Hãy hỏi về việc này **trước khi nhổ răng**, vì sau đó sẽ khó hơn.

{{caseBion|Phục hình răng sứ từ phôi Zolid Bion}}

## Trong lúc chờ thì dùng răng gì?

- Hàm tạm tháo lắp
- Cầu răng tạm bằng nhựa, nếu răng bên cạnh đã được mài làm trụ
- [Cầu răng dán](/bai-viet/cau-rang-dan-maryland) tạm ở vùng răng cửa
- Không cần răng tạm, nếu là răng hàm trong và bạn thấy ổn

## Để trống lâu quá có sao không?

Răng bên cạnh có thể nghiêng vào khoảng trống, răng đối diện có thể trồi ra. Xương tiếp tục tiêu dần. Khi đó làm răng sẽ khó và tốn hơn. Nếu chưa thể làm ngay, hãy hỏi về **hàm giữ khoảng**.

## Chăm sóc sau nhổ răng

- Cắn chặt gạc theo hướng dẫn
- Không súc mạnh, không dùng ống hút trong ngày đầu
- Không hút thuốc
- Ăn mềm, nhai bên kia
- Dùng thuốc đúng đơn

Đi khám ngay nếu chảy máu không cầm, sốt, sưng tăng hoặc **đau dữ dội sau 2 đến 4 ngày**, vì có thể là viêm ổ răng.

## Đã nhổ răng nhiều năm thì sao?

Vẫn làm được. Bác sĩ sẽ kiểm tra xương, các răng đã nghiêng và khớp cắn. Có thể cần chỉnh nha hoặc ghép xương trước. So sánh các hướng ở bài [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

## Có phải răng nào mất cũng cần làm lại?

Không. Răng khôn thường không cần thay. Răng hàm cuối cùng đôi khi cũng có thể để trống nếu ăn nhai tốt và răng đối diện ổn định. Hãy hỏi bác sĩ điều gì xảy ra nếu bạn không làm gì.

## Nguồn tham khảo

- [Bảo tồn xương ổ răng sau nhổ, Cochrane 2021](${pubmed(33899930)})
- [Cleveland Clinic, Dental Implants](${IMPLANTS})
`,
  },
  {
    slug: "noi-ngong-sau-khi-lam-rang-su",
    title: "Nói ngọng, vướng miệng sau khi làm răng sứ: bao lâu quen?",
    excerpt: "Răng cửa mới có thể làm âm s, x, ph, v nghe khác trong thời gian đầu. Vì sao, cách tập để nhanh quen và khi nào cần quay lại chỉnh hình dáng răng.",
    cover: "caseLunaris",
    body: `
Nói hơi khác sau khi làm răng cửa là chuyện hay gặp. Lưỡi và môi cần thời gian làm quen với hình dáng mới. Phần lớn người thấy **dễ chịu hơn sau vài ngày đến vài tuần**. Nếu không cải thiện, răng có thể cần được chỉnh.

## Vì sao răng ảnh hưởng đến giọng nói?

Nhiều âm được tạo ra khi hơi đi qua khe hẹp giữa lưỡi, môi và răng cửa. Một [nghiên cứu trên âm /s/](${pubmed(12066488)}) cho thấy thay đổi độ nghiêng của răng cửa trên làm âm này biến đổi ngay lập tức. Các tác giả cũng cho rằng phản xạ của cơ đóng vai trò lớn, vì vậy việc tập nói giúp ích.

## Âm nào dễ bị ảnh hưởng?

| Âm | Liên quan đến |
| s, x | Khe giữa lưỡi và răng cửa |
| ph, v | Môi dưới chạm rìa răng cửa trên |
| th, t, đ | Lưỡi chạm mặt sau răng cửa |

Răng dài hơn, dày hơn ở mặt trong hoặc đóng kín khe thưa đều có thể làm các âm này khác đi.

## Tập thế nào cho nhanh quen?

- Đọc to một trang sách mỗi ngày, chậm và rõ
- Lặp lại các từ khó: "xe sáu", "phở", "vui vẻ", "thứ tư"
- Ghi âm ngày đầu, một tuần sau nghe lại để so sánh
- Uống từng ngụm nước nếu miệng tiết nhiều nước bọt
- Trò chuyện bình thường, đừng cố nói ít đi

{{caseLunaris|Phục hình răng cửa từ phôi Zolid Lunaris}}

## Khi nào nên quay lại chỉnh?

- Sau 2 đến 4 tuần tập mà âm vẫn rít hoặc ngọng rõ
- Môi dưới bị cấn khi nói ph, v
- Lưỡi bị xước, đau ở một điểm
- Răng trên và dưới va vào nhau khi nói
- Hàm mỏi, khó chịu khi ngậm miệng

Bác sĩ có thể mài mỏng mặt trong hoặc rút ngắn rìa cắn một chút, rồi đánh bóng lại. Trường hợp lệch nhiều, có thể phải làm lại.

## Cách tránh từ đầu: thử bằng răng tạm

[Răng tạm](/bai-viet/rang-tam-khi-boc-rang-su) là dịp tốt nhất để kiểm tra giọng nói. Khi đeo răng tạm, hãy:

- Đọc to trước mặt bác sĩ
- Gọi điện cho người thân, hỏi họ nghe có khác không
- Ghi lại các từ khó nói
- Báo lại **trước khi** labo làm răng sứ hoàn thiện

Người làm nghề nói nhiều như giáo viên, ca sĩ, người dẫn chương trình nên báo nghề nghiệp ngay từ đầu. Tránh gắn răng ngay trước một sự kiện quan trọng.

## Vướng miệng nhưng nói vẫn bình thường?

Cảm giác "miệng đầy" thường giảm dần. Nếu răng sứ dày hơn hẳn răng cũ hoặc nướu sưng quanh viền, hãy kiểm tra lại. Răng quá dày ở sát nướu vừa vướng vừa khó làm sạch.

## Nước bọt nhiều hơn có sao không?

Miệng có thể tiết nhiều nước bọt hơn trong vài ngày vì coi răng mới là vật lạ. Đây là phản xạ bình thường và thường tự hết.

## Nguồn tham khảo

- [Độ nghiêng răng cửa trên và âm /s/, Int J Prosthodont 2002](${pubmed(12066488)})
`,
  },
  {
    slug: "ham-thao-lap-cau-rang-su-implant",
    title: "Mất nhiều răng: hàm tháo lắp, cầu răng sứ hay implant?",
    excerpt: "So sánh ba cách thay nhiều răng mất về cảm giác nhai, phẫu thuật, vệ sinh, chi phí và bảo trì. Gợi ý chọn theo sức khoẻ, xương hàm và ngân sách.",
    cover: "hero",
    body: `
Khi mất nhiều răng, có ba hướng chính. **Hàm tháo lắp** ít xâm lấn và tiết kiệm nhất lúc đầu. **Cầu răng sứ** cố định nhưng cần răng trụ khoẻ. **Implant** cho cảm giác gần răng thật hơn, đổi lại phải phẫu thuật và chi phí ban đầu cao.

## So sánh ba cách

| Tiêu chí | Hàm tháo lắp | Cầu răng sứ | Implant |
| Phẫu thuật | Không | Không | Có |
| Mài răng thật | Ít | Nhiều ở răng trụ | Không |
| Cố định | Không | Có | Có, hoặc hàm phủ tháo ra được |
| Khi mất nhiều răng | Dùng được | Cần đủ răng trụ | Dùng được nếu đủ xương |
| Chi phí ban đầu | Thấp nhất | Trung bình | Cao nhất |

## Hàm tháo lắp phù hợp với ai?

- Mất nhiều răng rải rác hoặc mất hết răng
- Không muốn hoặc không thể phẫu thuật
- Ngân sách hạn chế
- Cần răng dùng trong lúc chờ điều trị khác

Nhược điểm là có thể lỏng, vướng và phải tháo ra vệ sinh hằng ngày. Xương hàm thay đổi dần nên hàm cần được đệm hoặc làm lại theo thời gian.

## Cầu răng sứ phù hợp với ai?

- Mất một đến vài răng liền nhau
- Răng hai bên khoẻ, hoặc vốn đã cần bọc
- Muốn răng cố định mà không phẫu thuật

Nhịp càng dài, răng trụ càng chịu lực lớn. Dòng phôi cũng phải được chỉ định cho cầu dài, xem [các dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Implant phù hợp với ai?

- Xương hàm đủ, hoặc có thể ghép
- Bệnh nền được kiểm soát
- Có thể theo lịch điều trị nhiều tháng
- Vệ sinh răng tốt, tái khám đều

Mất hết răng không có nghĩa là cần một trụ cho mỗi răng. Vài trụ có thể đỡ cả hàm cố định hoặc hàm phủ.

{{hero|Phôi Zolid Lunaris trong máy phay}}

## Nghiên cứu nói gì về chi phí?

Một [tổng quan năm 2013](${pubmed(23527335)}) cho thấy:

- Thay **một răng**: implant có hiệu quả chi phí tốt so với cầu ba đơn vị.
- Thay **nhiều răng**: implant có chi phí ban đầu cao hơn, nhưng cải thiện chất lượng sống liên quan đến răng miệng tốt hơn.

Giá và điều kiện ở mỗi nước khác nhau, nên hãy tính theo báo giá thực tế của bạn.

## Cố định hay tháo ra được?

Cố định không phải lúc nào cũng hơn. Theo một [báo cáo đồng thuận năm 2018](${pubmed(30328187)}), người dùng đánh giá **hàm tháo ra được dễ giữ vệ sinh hơn** so với hàm cố định. Với người lớn tuổi hoặc khó cử động tay, đây là điểm rất đáng cân nhắc.

## Có thể kết hợp không?

Có. Ví dụ cầu răng sứ ở vùng răng cửa và hàm khung ở răng hàm, hoặc dùng hai trụ implant để giữ chặt hàm tháo lắp dưới. Bạn cũng có thể làm từng giai đoạn theo ngân sách.

## Chăm sóc từng loại

- **Hàm tháo lắp:** tháo ra chải rửa hằng ngày, thường bỏ ra khi ngủ, ngâm nước.
- **Cầu răng:** làm sạch dưới nhịp cầu mỗi ngày.
- **Implant:** làm sạch quanh trụ, khám định kỳ, xem [răng sứ trên implant](/bai-viet/rang-su-tren-implant).

## Câu hỏi để chốt lựa chọn

- Răng nào còn giữ được lâu?
- Mỗi cách cần bảo trì gì sau 5 và 10 năm?
- Nếu một phần bị hỏng thì sửa thế nào?
- Tôi có thể bắt đầu bằng cách đơn giản rồi nâng cấp sau không?

Chỉ mất một răng? Đọc [cầu răng sứ hay implant](/bai-viet/cau-rang-su-hay-implant).

## Nguồn tham khảo

- [Hiệu quả chi phí của implant, Int J Oral Maxillofac Implants 2013](${pubmed(23527335)})
- [Đánh giá của bệnh nhân về implant, Clin Oral Implants Res 2018](${pubmed(30328187)})
- [Cleveland Clinic, Dental Implants](${IMPLANTS})
`,
  },
  {
    slug: "rang-su-zolid-zi",
    title: "Răng sứ Zolid ZI: dòng bền nhất, che màu cùi răng sẫm",
    excerpt: "Zolid ZI có độ bền 1.200 MPa và độ trong 35%, dùng che cùi răng sẫm hoặc trụ kim loại, làm sườn cầu dài. Khi nào nên chọn và khi nào nên chọn dòng khác.",
    cover: "zi",
    body: `
**Zolid ZI** là dòng bền nhất và ít trong nhất trong họ Ceramill Zolid. Nghe "ít trong" có vẻ là nhược điểm, nhưng với răng đã đổi màu hoặc có trụ kim loại bên dưới, đó lại là điều bạn cần.

## Thông số do hãng công bố

| Thông số | Zolid ZI |
| Loại vật liệu | Zirconia 3Y, phôi trắng |
| Độ bền uốn | 1.200 MPa |
| Độ trong mờ | 35% |
| Màu | Trắng, nhuộm theo 16 màu VITA |
| Phù hợp | Sườn cầu dài, phục hình cần độ bền cao |

Nguồn: [trang sản phẩm của Amann Girrbach](${ZOLID}zolid-zi/).

## Vì sao độ trong thấp lại có ích?

Sứ trong cho ánh sáng đi qua. Nếu bên dưới là cùi răng xám, chốt hoặc trụ kim loại, ánh sáng mang theo màu tối đó ra ngoài. Răng sứ sẽ trông xỉn. ZI chặn bớt ánh sáng nên **giấu được màu nền**. Hãng mô tả dòng này phù hợp để phục hồi trên trụ đổi màu và cấu trúc kim loại.

## Khi nào ZI thường được cân nhắc?

- [Răng đã lấy tuỷ](/bai-viet/boc-rang-su-cho-rang-da-lay-tuy) và ngả màu xám, nâu
- [Răng nhiễm tetracycline](/bai-viet/rang-nhiem-tetracycline-fluor-co-nen-boc-su) sẫm
- Có chốt hoặc trụ kim loại bên dưới
- Làm sườn cho cầu răng dài

## Khi nào nên chọn dòng khác?

- Răng cửa có cùi sáng màu: dòng trong hơn sẽ tự nhiên hơn
- Một răng cửa đứng cạnh răng thật rất trong
- Bạn muốn răng nguyên khối có chuyển màu sẵn: xem [Zolid Bion](/bai-viet/rang-su-zolid-bion) hoặc [Zolid Lunaris](/bai-viet/rang-su-zolid-lunaris)

{{zi|Phôi Zolid ZI}}

## Vậy răng ZI có bị đục không?

Nếu dùng nguyên khối ở răng cửa, răng có thể trông đặc hơn răng thật. Vì vậy ZI hay được dùng làm **lớp sườn bên trong**, rồi kỹ thuật viên đắp sứ bên ngoài để có độ trong. Lớp sứ đắp đẹp nhưng có thể mẻ. Một [phân tích gộp năm 2023](${pubmed(37626273)}) cho thấy zirconia đắp sứ bị mẻ nhiều hơn loại nguyên khối.

Ở răng hàm phía trong, nơi ít lộ, răng nguyên khối thường là lựa chọn đơn giản và chắc hơn.

## 1.200 MPa có nghĩa là không thể vỡ?

Không. Đó là số đo trên mẫu thử trong phòng thí nghiệm. Răng trong miệng còn phụ thuộc độ dày, khớp cắn và lực nhai. Nếu bạn [nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong), vẫn cần máng bảo vệ.

## Câu nên hỏi bác sĩ

- Màu cùi răng của tôi có cần che không?
- ZI được dùng làm sườn hay nguyên khối?
- Nếu đắp sứ, phần nào có nguy cơ mẻ?
- Có thể làm sáng cùi răng trước để dùng dòng trong hơn không?

So sánh với các dòng còn lại ở [bảng 7 dòng Ceramill Zolid](/bai-viet/cac-dong-rang-su-ceramill-zolid).

## Nguồn tham khảo

- [Amann Girrbach, Zolid ZI](${ZOLID}zolid-zi/)
- [Zirconia nguyên khối và đắp sứ, Clin Oral Investig 2023](${pubmed(37626273)})
`,
  },
  {
    slug: "rang-su-zolid-drs",
    title: "Răng sứ Zolid DRS: làm răng sứ trong ngày có tốt không?",
    excerpt: "Zolid DRS nung khoảng 20 phút, bền 1.100 MPa, cho mão và cầu răng ngắn trong một buổi hẹn. Điều kiện để làm trong ngày và trường hợp không nên vội.",
    cover: "drs",
    body: `
**Zolid DRS** là phôi Ceramill dành cho quy trình làm nhanh. Theo hãng, mão và cầu răng ngắn có thể hoàn tất **trong một buổi hẹn**, nếu nơi làm có đủ thiết bị. Nhanh là lợi thế, nhưng không phải ca nào cũng hợp.

## Thông số do hãng công bố

| Thông số | Zolid DRS |
| Loại vật liệu | Zirconia 4Y nhiều lớp |
| Độ bền uốn | 1.100 MPa |
| Độ trong mờ | 45% |
| Màu | 16 màu VITA, BL1 và BL3 |
| Thời gian nung | Khoảng 20 phút trong lò tương thích |
| Chỉ định | Mão, cầu răng đến 3 đơn vị |

Nguồn: [trang sản phẩm](${ZOLID}zolid-drs/) và [danh mục của Amann Girrbach](${MAKER}).

## Nhanh hơn ở bước nào?

Zirconia thông thường cần chu trình nung dài. DRS được làm cho lò nung nhanh, nên bước này rút xuống khoảng 20 phút. Phôi cũng có sẵn màu và nhiều lớp, giúp giảm công đoạn nhuộm.

Những bước **không** nhanh hơn là khám, chữa nướu, thử răng và chỉnh khớp cắn. Đây lại là các bước quyết định răng dùng thoải mái hay không.

## Một buổi hẹn diễn ra thế nào?

- Khám, gây tê, mài răng
- [Quét răng kỹ thuật số](/bai-viet/lay-dau-rang-ky-thuat-so)
- Thiết kế và phay
- Nung, hoàn thiện bề mặt
- Thử, chỉnh khớp cắn và gắn

Bạn sẽ ở phòng khám nhiều giờ. Nên ăn trước, mang theo việc để làm và không hẹn gấp sau đó.

{{drs|Phôi Zolid DRS dạng khối}}

## Ai phù hợp?

- Một răng hoặc cầu ngắn
- Răng và nướu đang khoẻ
- Ở xa, khó đi lại nhiều lần
- Không muốn đeo [răng tạm](/bai-viet/rang-tam-khi-boc-rang-su)

## Ai không nên vội?

- Nướu đang viêm, chảy máu
- Răng cần chữa tuỷ hoặc đang đau
- Răng cửa cần màu thật khớp với răng bên cạnh
- Cầu dài hoặc [phục hình toàn hàm](/bai-viet/phuc-hinh-rang-su-toan-ham)
- Bạn muốn thử hình dáng, phát âm vài ngày trước khi quyết định

## Nung nhanh có làm răng yếu đi không?

Hãng công bố độ bền 1.100 MPa cho dòng này. Điều cần thiết là labo dùng **đúng lò và đúng chương trình nung** của hãng. Nung nhanh một loại phôi không được thiết kế cho việc đó là chuyện khác, và không nên làm.

## Hỏi gì trước khi đặt hẹn?

- Phòng khám có máy quét, máy phay và lò nung tại chỗ, hay gửi ra labo?
- Nếu răng làm xong chưa ưng thì xử lý thế nào?
- Tôi có phim và lần khám trước để biết răng này phù hợp không?
- Tôi có được nhận [thẻ và mã tra cứu](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) không?

Không cần gấp? Xem thêm [các dòng Zolid khác](/bai-viet/cac-dong-rang-su-ceramill-zolid) để có nhiều lựa chọn hơn.

## Nguồn tham khảo

- [Amann Girrbach, Zolid DRS](${ZOLID}zolid-drs/)
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "rang-su-zolid-ht-preshades-va-white",
    title: "Zolid HT+ Preshades và HT+ White: khác nhau thế nào?",
    excerpt: "Hai phôi Zolid HT+ có cùng độ trong 45% nhưng khác cách lên màu. So sánh Preshades nhuộm sẵn và White nhuộm tay, độ bền, ưu nhược điểm và cách chọn.",
    cover: "preshades",
    body: `
Hai dòng này cùng là zirconia 4Y, cùng độ trong 45% và đều được hãng chỉ định cho cầu dài. Khác biệt chính nằm ở **màu**: Preshades có màu sẵn từ nhà máy, White là phôi trắng để kỹ thuật viên nhuộm riêng.

## So sánh nhanh

| Thông số | HT+ Preshades | HT+ White |
| Độ bền uốn | 1.000 MPa | 1.100 MPa |
| Độ trong mờ | 45% | 45% |
| Màu | 16 màu VITA và nhóm trắng sáng, có sẵn | Trắng, nhuộm theo 16 màu VITA |
| Điểm mạnh | Màu đồng đều, ít phụ thuộc tay nghề nhuộm | Cá nhân hoá, tái tạo chi tiết riêng |
| Cầu dài | Có | Có |

Nguồn: trang [HT+ Preshades](${ZOLID}zolid-ht-preshades/) và [HT+ White](${ZOLID}zolid-ht-white/) của Amann Girrbach.

## Khi nào Preshades hợp lý?

- Răng hàm, nơi cần màu đúng tông và bền
- Làm nhiều răng, muốn màu **giống nhau giữa các răng**
- Có thể sau này phải làm thêm hoặc thay một răng: mã màu có sẵn giúp dễ làm lại gần với răng cũ

## Khi nào White hợp lý?

- Răng thật bên cạnh có đặc điểm riêng: vệt trắng, cổ răng đậm, rìa cắn trong
- Màu nằm giữa hai mã VITA
- Cầu dài cần cả độ bền lẫn màu riêng cho từng răng

Hãng lưu ý White có viền phay ổn định, cho phép làm viền mảnh, và phù hợp với cầu dài.

{{white|Phôi Zolid HT+ White}}

## White phụ thuộc vào ai làm

Phôi trắng được nhuộm bằng dung dịch màu trước khi nung. Kết quả tuỳ tay nghề kỹ thuật viên và thông tin họ nhận được. Muốn đẹp, hãy đề nghị phòng khám gửi labo:

- Ảnh răng cạnh thanh so màu
- Ảnh cười tự nhiên dưới ánh sáng ban ngày
- Màu cùi răng sau khi mài
- Ghi chú những chi tiết bạn muốn giữ hoặc bỏ

Xem [cách đọc bảng màu VITA](/bai-viet/bang-mau-rang-su-vita) để trao đổi dễ hơn.

{{preshades|Phôi Zolid HT+ Preshades}}

## Chênh nhau 100 MPa có đáng lo không?

Với răng đơn và cầu thông thường, cả hai đều ở mức cao. Danh mục của hãng nêu phục hình trên bốn đơn vị cần vật liệu có độ bền **ít nhất 800 MPa**, và cả hai đều vượt mức này. Khớp cắn, độ dày và thiết kế thường quan trọng hơn khoảng chênh đó.

## So với các dòng nhiều lớp

HT+ không có độ trong tăng dần về phía rìa cắn như [Zolid Bion](/bai-viet/rang-su-zolid-bion). Với răng cửa cần chuyển màu tự nhiên mà không nhuộm nhiều, dòng nhiều lớp có thể tiện hơn. Với răng hàm, HT+ thường đã đủ đẹp.

## Câu nên hỏi

- Răng này dùng Preshades hay White, vì sao?
- Nếu là White, ai nhuộm và tôi có được xem ảnh ca tương tự không?
- Mã màu của tôi có được ghi vào phiếu không?

## Nguồn tham khảo

- [Amann Girrbach, Zolid HT+ Preshades](${ZOLID}zolid-ht-preshades/)
- [Amann Girrbach, Zolid HT+ White](${ZOLID}zolid-ht-white/)
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "rang-su-zolid-fx-multilayer",
    title: "Răng sứ Zolid FX Multilayer: độ trong cao cho răng cửa",
    excerpt: "Zolid FX Multilayer là zirconia 5Y trong 49%, chuyển màu và độ trong sẵn trong phôi. Hợp với răng cửa và cầu đến 3 đơn vị. Ưu điểm và giới hạn cần biết.",
    cover: "fx",
    body: `
**Zolid FX Multilayer** được tạo ra cho vùng răng cửa. Phôi có độ trong cao nhất của họ Zolid, 49%, và chuyển màu dần từ cổ răng đến rìa cắn. Đổi lại, đây là dòng có độ bền thấp nhất trong họ, nên **vị trí sử dụng** rất quan trọng.

## Thông số do hãng công bố

| Thông số | Zolid FX Multilayer |
| Loại vật liệu | Zirconia 5Y nhiều lớp |
| Độ bền uốn | 700 MPa |
| Độ trong mờ | 49% |
| Màu | 16 màu VITA và nhóm trắng sáng |
| Chỉ định | Mão, cầu răng đến 3 đơn vị |

Nguồn: [trang sản phẩm](${ZOLID}zolid-fx-multilayer/) và [danh mục của Amann Girrbach](${MAKER}).

## Vì sao FX trông giống men răng?

Răng thật không có một màu phẳng. Cổ răng ấm và đặc hơn, rìa cắn trong hơn. FX có sẵn sự chuyển tiếp mềm giữa vùng men, ngà và cổ răng ngay trong phôi. Kỹ thuật viên đặt răng vào đúng độ cao của phôi để lấy vùng màu cần.

Theo hãng, mỗi phôi cho phép lấy **hai tông màu** tuỳ cách đặt răng.

## Khi nào nên cân nhắc FX?

- Một đến vài răng cửa đơn lẻ
- Cùi răng còn sáng màu
- Khớp cắn bình thường, không nghiến mạnh
- Bạn ưu tiên vẻ trong tự nhiên

{{fx|Phôi Zolid FX Multilayer}}

## Khi nào nên chọn dòng khác?

| Tình huống | Nên hỏi về |
| Cùi răng sẫm, có chốt kim loại | [Zolid ZI](/bai-viet/rang-su-zolid-zi) hoặc xử lý màu cùi trước |
| Cầu dài hơn 3 đơn vị | [Zolid Bion](/bai-viet/rang-su-zolid-bion) hoặc HT+ |
| Răng hàm chịu lực lớn | HT+, Bion |
| [Nghiến răng](/bai-viet/nghien-rang-co-boc-rang-su-duoc-khong) nặng | Dòng bền hơn, kèm máng bảo vệ |

## 700 MPa có đủ bền không?

Với răng cửa đơn lẻ và cầu ngắn đúng chỉ định thì có. Một [tổng quan năm 2026](${pubmed(40738693)}) về zirconia 5Y nói chung cũng ủng hộ dùng cho cầu 3 đơn vị ở vùng răng cửa. Vấn đề chỉ phát sinh khi dùng ngoài chỉ định, chẳng hạn làm cầu dài.

## Càng trong có phải càng đẹp?

Không hẳn. Nếu răng thật của bạn khá đục hoặc cùi răng tối màu, sứ quá trong sẽ trông **xám** khi đứng cạnh. Hãy thử răng trước khi gắn và xem dưới ánh sáng ban ngày.

Màu xi măng gắn cũng ảnh hưởng đến răng sứ trong. Bác sĩ có thể thử màu xi măng trước khi gắn vĩnh viễn.

## FX, Bion hay Lunaris cho răng cửa?

- **FX:** trong nhất, hợp với ca đơn lẻ
- **Bion:** gần bằng về độ trong ở rìa cắn, bền hơn
- **[Lunaris](/bai-viet/rang-su-zolid-lunaris):** chú trọng khớp màu VITA

Bài [chọn răng sứ Ceramill cho răng cửa](/bai-viet/rang-su-ceramill-cho-rang-cua) phân tích kỹ hơn.

## Nguồn tham khảo

- [Amann Girrbach, Zolid FX Multilayer](${ZOLID}zolid-fx-multilayer/)
- [Tổng quan về độ bền của zirconia trong, J Prosthodont Res 2026](${pubmed(40738693)})
`,
  },
  {
    slug: "rang-su-zolid-bion",
    title: "Răng sứ Zolid Bion: vừa trong vừa bền 1.100 MPa",
    excerpt: "Zolid Bion kết hợp zirconia 4Y và 5Y, bền 1.100 MPa, độ trong tăng từ 45 đến 49% về phía rìa cắn. Dùng được từ răng đơn đến cầu dài. Ưu nhược điểm.",
    cover: "bion",
    body: `
**Zolid Bion** giải bài toán khó của zirconia: loại càng trong thường càng yếu. Phôi này ghép hai loại zirconia để phần rìa cắn trong hơn, mà hãng vẫn công bố độ bền 1.100 MPa.

## Thông số do hãng công bố

| Thông số | Zolid Bion |
| Loại vật liệu | Zirconia nhiều lớp, 4Y và 5Y |
| Độ bền uốn | 1.100 MPa, trên 800 MPa ở mọi lớp |
| Độ trong mờ | 45 đến 49% |
| Màu | 16 màu VITA, BL0 đến BL4 |
| Chỉ định | Từ dán sứ, mão đơn đến cầu dài |

Nguồn: [trang sản phẩm](${ZOLID}zolid-bion/) và [danh mục của Amann Girrbach](${MAKER}).

## Chuyển màu "ba chiều" nghĩa là gì?

Ở phôi nhiều lớp đơn giản, chỉ màu thay đổi từ trên xuống dưới. Với Bion, **cả màu lẫn độ trong** cùng thay đổi. Cổ răng ấm và đặc hơn, rìa cắn trong hơn. Nhờ vậy răng nguyên khối có chiều sâu mà không cần đắp nhiều sứ bên ngoài.

Ít đắp sứ cũng có nghĩa là ít lớp có thể mẻ. Đây là lợi thế chung của [zirconia nguyên khối](/bai-viet/rang-su-zirconia-la-gi).

## Con số "trên 800 MPa ở mọi lớp" quan trọng vì sao?

Phôi ghép hai loại vật liệu có thể có lớp yếu hơn. Danh mục của hãng nêu phục hình trên bốn đơn vị cần ít nhất 800 MPa. Bion giữ mức này ở mọi lớp, nên phần nối giữa các răng của cầu không nhất thiết phải tránh một vùng nào đó trong phôi.

{{caseBion|Phục hình răng sứ từ phôi Zolid Bion}}

## Khi nào nên cân nhắc Bion?

- Làm nhiều răng liền nhau, gồm cả răng cửa và răng hàm
- Cầu dài đi qua vùng răng cửa
- [Phục hình toàn hàm](/bai-viet/phuc-hinh-rang-su-toan-ham)
- Muốn răng nguyên khối nhưng vẫn có chuyển màu

Dùng một dòng phôi cho cả vùng cười giúp màu giữa các răng dễ đồng đều hơn.

## Khi nào có thể chọn dòng khác?

- Một răng cửa đơn lẻ, cần độ trong tối đa: [Zolid FX Multilayer](/bai-viet/rang-su-zolid-fx-multilayer)
- Cùi răng rất sẫm: [Zolid ZI](/bai-viet/rang-su-zolid-zi)
- Răng hàm trong cùng, ít lộ: HT+ có thể đã đủ, hãy so [HT+ Preshades và White](/bai-viet/rang-su-zolid-ht-preshades-va-white)
- Cần xong trong ngày: [Zolid DRS](/bai-viet/rang-su-zolid-drs)

## Phôi tốt chưa đủ

Để tận dụng phần chuyển màu, kỹ thuật viên phải đặt răng đúng độ cao trong phôi. Đặt sai, rìa cắn có thể đục hoặc cổ răng lại quá trong. Bề mặt cũng cần được đánh bóng kỹ để [giảm mòn răng đối diện](${pubmed(33616572)}).

## Câu nên hỏi

- Răng tôi có làm nguyên khối bằng Bion được không?
- Labo có thanh so màu dành cho Bion không?
- Phiếu điều trị có ghi rõ "Zolid Bion" không?

Khi nhận răng, hãy [tra mã](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) để xác nhận đúng dòng phôi.

## Nguồn tham khảo

- [Amann Girrbach, Zolid Bion](${ZOLID}zolid-bion/)
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
- [Độ mòn răng đối diện zirconia, Int J Prosthodont 2021](${pubmed(33616572)})
`,
  },
  {
    slug: "rang-su-zolid-lunaris",
    title: "Răng sứ Zolid Lunaris: đặc điểm, màu sắc, ai phù hợp?",
    excerpt: "Zolid Lunaris là phôi zirconia nhiều lớp mới của Ceramill, bền 1.000 MPa, trong 46%, đủ 16 màu VITA và BL0 đến BL4. Khi nào nên chọn dòng này.",
    cover: "lunaris",
    body: `
**Zolid Lunaris** là dòng phôi nhiều lớp mới trong họ Ceramill Zolid. Điểm hãng nhấn mạnh là **màu**: tông A đến D đậm nét, để răng sau khi nung và phủ bóng đã gần với bảng màu VITA.

## Thông số do hãng công bố

| Thông số | Zolid Lunaris |
| Loại vật liệu | Zirconia nhiều lớp, 3Y và 4Y |
| Độ bền uốn | 1.000 MPa |
| Độ trong mờ | 46% |
| Màu | 16 màu VITA, BL0 đến BL4 |
| Thời gian nung | Có thể còn 15 phút với lò tương thích |
| Chỉ định | Đến cầu dài |

Nguồn: [trang sản phẩm](${ZOLID}zolid-lunaris/) và [danh mục của Amann Girrbach](${MAKER}).

## Màu đậm nét có lợi gì cho bạn?

Nhiều răng sứ khi làm xong trông nhạt hoặc hơi xám so với thanh so màu. Labo phải nhuộm thêm bên ngoài. Lớp nhuộm này mỏng và có thể **mòn dần** theo thời gian ở những chỗ chạm nhiều.

Khi màu nằm sẵn trong phôi, phần nhuộm bề mặt cần ít hơn. Quy trình hãng mô tả rất gọn: phay, nung, phủ bóng.

## Ai nên cân nhắc Lunaris?

- Cần khớp màu với răng thật tông A, B, C hoặc D rõ
- Làm nhiều răng cửa, muốn màu đồng đều
- Chọn màu trắng sáng, từ BL0 đến BL4
- Muốn răng nguyên khối cho cả răng cửa và răng hàm

{{lunaris|Phôi Zolid Lunaris}}

## Lunaris hay Bion?

| Tiêu chí | Lunaris | [Bion](/bai-viet/rang-su-zolid-bion) |
| Trọng tâm | Màu sắc theo VITA | Độ trong tăng dần |
| Độ bền | 1.000 MPa | 1.100 MPa |
| Độ trong | 46% | 45 đến 49% |
| Loại zirconia | 3Y và 4Y | 4Y và 5Y |
| Màu | 16 VITA, BL0 đến BL4 | 16 VITA, BL0 đến BL4 |

Chênh lệch độ bền giữa hai dòng không phải lý do chính để chọn. Hãy nhìn răng thật bên cạnh: nếu rìa cắn rất trong, Bion có thể gần hơn. Nếu răng đặc và rõ màu, Lunaris đáng thử.

## Khi nào nên chọn dòng khác?

- Răng cửa đơn lẻ cần độ trong tối đa: [Zolid FX Multilayer](/bai-viet/rang-su-zolid-fx-multilayer)
- Cùi răng rất sẫm: [Zolid ZI](/bai-viet/rang-su-zolid-zi)
- Răng thật có nhiều chi tiết riêng: phôi trắng nhuộm tay, xem [HT+ White](/bai-viet/rang-su-zolid-ht-preshades-va-white)

## Chọn BL0 đến BL4 thế nào cho khéo?

BL là nhóm sáng hơn răng tự nhiên. Nếu chỉ làm vài răng, màu này dễ lộ. Nên so với các răng còn lại và lòng trắng mắt, và cân nhắc [tẩy trắng răng thật trước](/bai-viet/tay-trang-rang-khi-da-boc-su).

## Nung 15 phút, có phải răng làm xong ngay?

Không. Đó chỉ là thời gian nung khi dùng đúng lò. Răng vẫn cần thiết kế, phay, phủ bóng, thử và chỉnh. Hãy hỏi phòng khám về lịch thực tế, xem [quy trình bọc răng sứ](/bai-viet/quy-trinh-boc-rang-su).

## Kiểm tra trước khi gắn

- Xem răng dưới ánh sáng ban ngày, cạnh răng thật
- Hỏi mã màu đã dùng và ghi lại
- [Tra mã trên thẻ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang), dòng phôi phải hiện là Zolid Lunaris

## Nguồn tham khảo

- [Amann Girrbach, Zolid Lunaris](${ZOLID}zolid-lunaris/)
- [Amann Girrbach, danh mục phôi zirconia](${MAKER})
`,
  },
  {
    slug: "bao-hanh-toan-cau-phoi-zolid",
    title: "Phôi Zolid bảo hành toàn cầu 10 năm: hiểu cho đúng",
    excerpt: "Phôi sứ Ceramill Zolid được Amann Girrbach bảo hành 10 năm tại 64 quốc gia, có Việt Nam. Ai được bảo hành, lỗi nào được nhận và cách tra cứu theo mã phôi.",
    cover: "material",
    body: `
Răng sứ làm từ phôi Ceramill Zolid có thêm một lớp bảo hành từ chính hãng sản xuất phôi. Amann Girrbach **bảo hành vật liệu 10 năm** cho răng sứ Zolid gắn mới từ ngày 1/4/2022, tại 64 quốc gia, **trong đó có Việt Nam**.

Bài này giải thích bảo hành đó dành cho ai, gồm những gì và tra cứu ra sao.

## Ba lớp bảo hành của một chiếc răng sứ

| Ai bảo hành | Cho điều gì | Bạn tra ở đâu |
| Phòng khám | Việc điều trị và gắn răng | Giấy tờ của phòng khám |
| Labo | Chiếc răng sứ đã chế tác | [Mã trên thẻ](/#tra-cuu) |
| Hãng làm phôi | Vật liệu Zolid | [Mã HIBC trên nhãn phôi](/#bao-hanh-phoi) |

Ba lớp này bổ sung cho nhau. Bảo hành của hãng không thay thế bảo hành của phòng khám hay labo.

## Ai được hãng bảo hành?

Theo điều kiện của hãng, người được bảo hành là **labo hoặc nha sĩ** đầu tiên làm ra hoặc gắn chiếc răng sứ. Bệnh nhân không yêu cầu trực tiếp với hãng, và bảo hành này không chuyển sang tên bệnh nhân.

Với bạn, lợi ích là gián tiếp: răng làm từ vật liệu được hãng đứng sau, và phòng khám có nơi để làm việc khi vật liệu có lỗi. Khi răng có vấn đề, nơi đầu tiên cần gọi vẫn là phòng khám đã gắn răng.

## Những dòng phôi nào được bảo hành?

- [Zolid ZI](/bai-viet/rang-su-zolid-zi)
- [Zolid HT+ White và HT+ Preshades](/bai-viet/rang-su-zolid-ht-preshades-va-white)
- Zolid Gen-X
- [Zolid DRS](/bai-viet/rang-su-zolid-drs)
- [Zolid FX Multilayer](/bai-viet/rang-su-zolid-fx-multilayer)
- [Zolid Bion](/bai-viet/rang-su-zolid-bion)
- [Zolid Lunaris](/bai-viet/rang-su-zolid-lunaris)

## Lỗi nào được bảo hành?

Hãng nhận trường hợp răng sứ **gãy vỡ do vật liệu**, hoặc hư hỏng tương tự, sau khi đã gắn vào miệng. Labo hoặc nha sĩ được chọn một trong hai:

- Nhận 100 € cho mỗi đơn vị răng lỗi. Cầu răng 4 đơn vị là 400 €.
- Đổi miễn phí sản phẩm lỗi.

Mỗi trường hợp chỉ được bảo hành một lần.

## Trường hợp nào không được nhận?

Hãng liệt kê 16 trường hợp loại trừ. Những điều bệnh nhân nên biết:

- Không khám răng định kỳ ít nhất mỗi năm một lần
- Không chăm sóc, vệ sinh răng sứ
- Răng vỡ do tai nạn hoặc chịu lực quá mức
- Sâu răng, viêm nha chu
- Hao mòn thông thường
- Răng sứ chỉ gắn tạm

{{lunaris|Phôi Zolid Lunaris, một trong các dòng được hãng bảo hành}}

## Tra cứu bảo hành theo mã phôi thế nào?

Mỗi phôi có mã HIBC trên nhãn, bắt đầu bằng dấu +. Mã này nằm ở labo, khác với mã trên thẻ của bạn.

### Bước 1: Lấy mã

Labo xem trên nhãn phôi. Bệnh nhân có thể hỏi phòng khám.

### Bước 2: Nhập vào trang của hãng

Mở [ô tra cứu theo mã phôi](/#bao-hanh-phoi), nhập mã và e-mail. Thông tin được gửi thẳng tới Amann Girrbach.

### Bước 3: Tải giấy chứng nhận

Hãng tạo giấy chứng nhận bảo hành dạng PDF cho phôi đó.

Nếu bạn chỉ có thẻ của phòng khám, hãy [tra mã trên thẻ](/bai-viet/cach-kiem-tra-rang-su-ceramill-chinh-hang) để xem dòng phôi, labo chế tác và thời hạn bảo hành của labo.

## Labo và nha sĩ cần làm gì khi có lỗi?

- Báo cho Amann Girrbach bằng văn bản hoặc e-mail **trong vòng 6 tháng** kể từ khi biết lỗi
- Gửi ảnh hoặc các mảnh vỡ, số lô hoặc hoá đơn, tệp thiết kế STL
- Kèm giấy xác nhận bệnh nhân khám định kỳ, ít nhất 12 tháng một lần
- Kèm tài liệu cho thấy đã làm đúng hướng dẫn của hãng
- Gửi sản phẩm lỗi về hãng; labo hoặc nha sĩ chịu phí gửi đi

Vì vậy, labo nên lưu số lô phôi của từng ca, còn phòng khám nên ghi lại các lần tái khám.

## Bệnh nhân nên giữ gì?

- Thẻ có mã tra cứu của răng sứ
- Hoá đơn và giấy bảo hành của phòng khám
- Lịch sử khám răng, ít nhất mỗi năm một lần

Xem thêm [cách đọc điều khoản bảo hành răng sứ](/bai-viet/bao-hanh-rang-su).

## Tải điều kiện bảo hành đầy đủ

[Điều kiện bảo hành Zolid 10 năm, bản tiếng Việt (PDF)](/tai-lieu/bao-hanh-10-nam-zolid.pdf). Đây là bản dịch để tham khảo; khi có khác biệt, bản tiếng Anh của hãng được áp dụng.

## Nguồn tham khảo

- [Amann Girrbach, điều kiện bảo hành Zolid 10 năm (tiếng Anh)](https://www.amanngirrbach.com/zolid-certificate/wp-content/uploads/sites/2/2026/11/Zolid-10-Jahre-Garantie_Flyer_A4h_AG9019_v01_EN_1026.pdf)
- [Amann Girrbach, trang tạo chứng nhận theo mã HIBC](https://www.amanngirrbach.com/zolid-certificate/)
`,
  },
];
