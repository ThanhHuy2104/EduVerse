import CourseCard from '../../../components/CourseCard.jsx'

const CoursesPage = () => (
  <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 4 }, (_, index) => (
      <CourseCard key={index} />
    ))}
  </section>
)

export default CoursesPage
