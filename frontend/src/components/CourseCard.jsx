import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { formatVND } from "../data/mockData";

const demoCourse = {
  id: 1,
  title:
    "Node.js, Express & MySQL: Xây dựng hệ thống Backend chuẩn doanh nghiệp",
  category: "Backend",
  duration: "18 giờ",
  instructor: "Nguyễn Minh Quân",
  rating: 4.9,
  reviewCount: 128,
  price: 799000,
  thumbnail: "https://monamedia.co/wp-content/uploads/2022/11/backend-la-gi.png",
};

const CourseCard = ({ course = demoCourse }) => {
  const navigate = useNavigate();
  const data = { ...demoCourse, ...course };

  const handleOpenDetail = () => {
    navigate(`/courses/${data.id}`);
  };

  return (
    <div
      onClick={handleOpenDetail}
      className="flex w-full max-w-xl cursor-pointer flex-col overflow-hidden rounded-2xl border border-blue-900 bg-white transition hover:shadow-md"
    >
      <div className="relative h-52 w-full shrink-0 overflow-hidden bg-blue-900 md:h-48 xl:h-40">
        <img
          src={data.thumbnail}
          alt={data.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute left-3 right-3 top-4 flex items-center justify-between sm:left-4 sm:right-4">
          <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-950">
            {data.category}
          </span>
          <span className="rounded-md bg-zinc-950 px-2.5 py-1 text-[10px] font-semibold text-white">
            {data.duration}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-zinc-950">
            {data.title}
          </h3>
          <p className="mt-2 text-[11px] text-zinc-500">{data.instructor}</p>

          <div className="mt-3 flex items-center gap-2 text-[11px]">
            <span className="font-bold text-zinc-950">{data.rating}</span>
            <span
              className="flex items-center gap-0.5 text-amber-400"
              aria-label={`${data.rating} sao`}
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} className="h-3 w-3 fill-current" />
              ))}
            </span>
            <span className="text-zinc-400">({data.reviewCount})</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2">
          <span className="text-sm font-bold text-zinc-950">
            {data.price === 0 ? "Miễn phí" : formatVND(data.price)}
          </span>
          <div
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50"
            >
              Thêm vào giỏ hàng
            </button>
            <button
              type="button"
              className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50"
            >
              Mua ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
