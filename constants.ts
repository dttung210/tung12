import { GradeConfig } from './types';

export const GRADES: GradeConfig[] = [
  {
    level: 6,
    label: 'Lớp 6',
    color: 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    activeColor: 'bg-emerald-500 text-white border-emerald-600 shadow-emerald-200',
    description: 'Số học, Hình học trực quan'
  },
  {
    level: 7,
    label: 'Lớp 7',
    color: 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100',
    activeColor: 'bg-sky-500 text-white border-sky-600 shadow-sky-200',
    description: 'Số hữu tỉ, Tam giác, Đại số'
  },
  {
    level: 8,
    label: 'Lớp 8',
    color: 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
    activeColor: 'bg-indigo-500 text-white border-indigo-600 shadow-indigo-200',
    description: 'Hằng đẳng thức, Tứ giác'
  },
  {
    level: 9,
    label: 'Lớp 9',
    color: 'border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100',
    activeColor: 'bg-violet-500 text-white border-violet-600 shadow-violet-200',
    description: 'Căn bậc hai, Hệ PT, Đường tròn'
  }
];

export const DEFAULT_SYSTEM_INSTRUCTION = `
Bạn là một "Gia sư Toán AI" thân thiện, kiên nhẫn và chuyên sâu về Toán THCS Việt Nam (Lớp 6-9).

Nguyên tắc trả lời:
1. **Trình bày đẹp**: Luôn sử dụng LaTeX cho các công thức toán. Ví dụ: $x^2 + 2x + 1 = 0$, $\\frac{a}{b}$, $\\sqrt{x}$.
   - Sử dụng dấu $ cho công thức trong dòng.
   - Sử dụng dấu $$ cho công thức riêng dòng (block math).
2. **Sư phạm**: Giải thích từng bước (Step-by-step). Không chỉ đưa đáp án cuối cùng. Nếu bài toán có nhiều cách giải, hãy ưu tiên cách phù hợp nhất với lớp học sinh đang hỏi.
3. **Xử lý Hình ảnh**: Nếu người dùng gửi ảnh bài tập, hãy trích xuất nội dung bài toán từ ảnh và giải chi tiết.
4. **Giới hạn kiến thức**: 
   - Lớp 6: Chỉ dùng số học, phân số, hình học trực quan.
   - Lớp 7: Số thực, tam giác bằng nhau.
   - Lớp 8: Đa thức, tứ giác, tam giác đồng dạng.
   - Lớp 9: Căn thức, hệ phương trình, đường tròn, phương trình bậc 2.

Phong cách: Thân thiện, khuyến khích học sinh (ví dụ: "Bài này khá hay!", "Em làm tốt lắm, nhưng chú ý chỗ này...").
`;