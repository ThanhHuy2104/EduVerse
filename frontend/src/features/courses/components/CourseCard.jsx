import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { formatVND } from "../../../data/mockData.js";
import BuyCourseButton from "../../enrollments/components/BuyCourseButton.jsx";
import AddToCartButton from "../../cart/components/AddToCartButton.jsx";
import { getCourseProgress } from "../services/lesson.service.js";

const CourseCard = ({ course, purchased, firstLessonId }) => {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (!purchased) {
      setProgress(null);
      return undefined;
    }

    let active = true;
    setProgress(null);
    getCourseProgress(course.id)
      .then((data) => {
        if (active) setProgress(data);
      })
      .catch(() => {
        if (active) setProgress({ progressPercent: 0, unavailable: true });
      });

    return () => { active = false; };
  }, [course.id, purchased]);

  const handleOpenDetail = () => {
    navigate(`/courses/${course.id}`);
  };

  return (
    <div
      onClick={handleOpenDetail}
      className="flex w-full max-w-xl cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:shadow-md"
    >
      <div className="relative h-52 w-full shrink-0 overflow-hidden bg-slate-50 md:h-48 xl:h-40">
        {course.thumbnail_url && (
          <img
            src={course.thumbnail_url}
            alt={course.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute left-3 right-3 top-4 flex items-center justify-between sm:left-4 sm:right-4">
          <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-zinc-950">
            {course.category}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-zinc-950">
            {course.title}
          </h3>
          <p className="mt-2 text-[11px] text-zinc-600">{course.instructor}</p>

          {purchased && (
            <div className="mt-3" aria-label="Tiến độ học tập">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-zinc-600">Tiến độ hoàn thành</span>
                <span className="font-semibold text-blue-900">
                  {progress ? `${progress.progressPercent}%` : '…'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`Tiến độ khóa học ${course.title}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress?.progressPercent ?? 0}
                className="h-2 overflow-hidden rounded-full bg-zinc-200"
              >
                <div
                  className="h-full rounded-full bg-blue-900 transition-[width]"
                  style={{ width: `${progress?.progressPercent ?? 0}%` }}
                />
              </div>
              {progress?.unavailable && (
                <p className="mt-1 text-[10px] text-zinc-500">Chưa tải được tiến độ</p>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2 text-[11px]">
            <span className="font-bold text-zinc-950">{course.rating}</span>
            <span
              className="flex items-center gap-0.5 text-amber-400"
              aria-label={`${course.rating} sao`}
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  className={`h-3 w-3 ${index < Math.round(course.rating) ? "fill-current" : "text-zinc-300"}`}
                />
              ))}
            </span>
            <span className="text-zinc-400">({course.reviewCount})</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2">
          <span className="text-sm font-bold text-zinc-950">
            {Number(course.price) === 0 ? "Miễn phí" : formatVND(course.price)}
          </span>
          {purchased === false ? (
          <div
            className="flex items-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <AddToCartButton
              courseId={course.id}
              className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50 disabled:opacity-50"
            />
            <BuyCourseButton
              courseId={course.id}
              className="cursor-pointer rounded-xl border border-blue-900 px-3 py-1.5 text-[10px] font-semibold text-blue-900 hover:bg-blue-50 disabled:opacity-50"
            />
          </div>
          ) : purchased && firstLessonId ? (
            <Link to={`/lessons/${firstLessonId}`} onClick={(event) => event.stopPropagation()}
              className="rounded-xl bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
              Vào học
            </Link>
          ) : (
            <span className="text-xs font-semibold text-blue-900">
              {purchased ? "Chưa có bài học" : "Xem chi tiết"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
