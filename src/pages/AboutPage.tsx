import './AboutPage.css';

export function AboutPage() {
  return (
    <section className="about-page">
      <h2>About</h2>
      <p className="about-page__lead">
        Character Catalog is a study project for the RS School React course.
      </p>
      <div className="about-page__cards">
        <article className="info-card">
          <h3>Author</h3>
          <p>
            <a href="https://github.com/VasilyeuUV">Vlad Vasilev (VasilyeuUV)</a> — author of this
            project.
          </p>
        </article>
        <article className="info-card">
          <h3>Course</h3>
          <p>
            <a href="https://rs.school/courses/reactjs">RS School React course</a> — the course this
            application was built for.
          </p>
        </article>
      </div>
    </section>
  );
}
