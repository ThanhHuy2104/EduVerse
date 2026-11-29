import { Star } from "lucide-react";
import { formatVND } from "../data/mockData";

const demoCourse = {
  title:
    "Node.js, Express & MySQL: Xây dựng hệ thống Backend chuẩn doanh nghiệp",
  price: 799000,
};

const CourseCard = () => (
  <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-blue-900 bg-white">
    <div className="relative h-52 w-full overflow-hidden bg-blue-900 md:h-48 xl:h-40">
      <img
        src="https://monamedia.co/wp-content/uploads/2022/11/backend-la-gi.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute left-3 right-3 top-4 flex items-center justify-between sm:left-4 sm:right-4">
        <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-950">
          Backend
        </span>
        <span className="rounded-md bg-zinc-950 px-2.5 py-1 text-[10px] font-semibold text-white">
          18 giờ
        </span>
      </div>
    </div>

    <div className="flex flex-col justify-between p-4 sm:p-5">
      <div>
        <h3 className="text-sm font-bold leading-snug text-zinc-950">
          {demoCourse.title}
        </h3>
        <p className="mt-2 text-[11px] text-zinc-500">Nguyễn Minh Quân</p>

        <div className="mt-3 flex items-center gap-2 text-[11px]">
          <span className="font-bold text-zinc-950">4.9</span>
          <span
            className="flex items-center gap-0.5 text-amber-400"
            aria-label="5 sao"
          >
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} className="h-3 w-3 fill-current" />
            ))}
          </span>
          <span className="text-zinc-400">(128)</span>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between border-t border-zinc-100 pt-2">
        <span className="text-sm font-bold text-zinc-950">
          {formatVND(demoCourse.price)}
        </span>
        <div className="flex items-center gap-2">
          <button className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50">
            Thêm vào giỏ hàng
          </button>
          <button className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50">
            Mua ngay
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default CourseCard;
