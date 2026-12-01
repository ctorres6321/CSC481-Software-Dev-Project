import { Link } from 'react-router-dom';
import './AboutPage.css';

const team = [
  { name: 'Christopher', initial: 'C' },
  { name: 'Kimberly', initial: 'K' },
  { name: 'Melanie', initial: 'M' },
  { name: 'Danny', initial: 'D' },
];

function AboutPage() {
  return (
    <div className="about-page">
      <header className="about-header">
        <Link to="/" className="about-brand">
          The Reading Nook
        </Link>

        <Link to="/" className="about-home-link">
          ← Back home
        </Link>
      </header>

      <main>
        <section className="about-intro">
          <span className="about-eyebrow">THE STORY BEHIND THE SHELF</span>

          <h1>
            Every reader deserves
            <br />
            <em>a little nook.</em>
          </h1>

          <p>
            A place to discover something new, keep your favorites close,
            and share the stories that stay with you.
          </p>

          <span className="about-flourish" aria-hidden="true">
            ❦
          </span>
        </section>

        <section className="about-story" aria-labelledby="about-story-title">
          <div className="about-story-copy">
            <span className="about-eyebrow">WELCOME TO OUR CORNER</span>
            <h2 id="about-story-title">Made for readers, by students.</h2>

            <p>
              The Reading Nook started with a simple idea: finding your
              next book should feel as inviting as browsing a cozy
              little bookstore.
            </p>

            <p>
              We built this website for our CSC 481 project at California
              State University, Dominguez Hills. It brings book discovery,
              a personal bookshelf, and book discussions together in
              one place.
            </p>

            <p>
              Whether you already have a favorite author or have no idea
              what to read next, there’s room for you here.
            </p>
          </div>

          <div className="about-art" aria-hidden="true">
            <span className="about-art-star">✦</span>

            <div className="about-standing-books">
              <div className="about-spine about-spine-one">
                <span>DISCOVER</span>
              </div>
              <div className="about-spine about-spine-two">
                <span>READ</span>
              </div>
              <div className="about-spine about-spine-three">
                <span>CONNECT</span>
              </div>
            </div>

            <div className="about-shelf" />
            <p>One more chapter…</p>
          </div>
        </section>

        <section className="about-features-section">
          <div className="about-section-heading">
            <span className="about-eyebrow">MAKE YOURSELF AT HOME</span>
            <h2>A little space for your love of books</h2>
          </div>

          <div className="about-features">
            <article className="about-feature">
              <span className="about-feature-number">01</span>
              <h3>Discover your next read</h3>
              <p>
                Search by title or author and explore book details
                before choosing your next adventure.
              </p>
            </article>

            <article className="about-feature">
              <span className="about-feature-number">02</span>
              <h3>Keep your favorites close</h3>
              <p>
                Build your own saved bookshelf so the books that catch
                your eye are easy to find again.
              </p>
            </article>

            <article className="about-feature">
              <span className="about-feature-number">03</span>
              <h3>Share the conversation</h3>
              <p>
                Join book discussions, share your thoughts, and see
                a story from another reader’s perspective.
              </p>
            </article>
          </div>
        </section>

        <section className="about-team-section">
          <div className="about-section-heading">
            <span className="about-eyebrow">THE PEOPLE BEHIND THE PAGES</span>
            <h2>Meet our team</h2>
            <p>Four students bringing The Reading Nook to life.</p>
          </div>

          <ul className="about-team-list">
            {team.map((member, index) => (
              <li
                className={`about-member about-member-${index + 1}`}
                key={member.name}
              >
                <div className="about-member-frame">
                  <span className="about-member-label">THE READING NOOK</span>

                  <span className="about-member-initial" aria-hidden="true">
                    {member.initial}
                  </span>

                  <h3>{member.name}</h3>
                  <span className="about-member-divider" aria-hidden="true">
                    ❦
                  </span>
                  <p>Project team</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="about-closing">
          <span aria-hidden="true">❦</span>
          <h2>Your next chapter is waiting.</h2>
          <p>Let’s find a book you’ll want to get lost in.</p>
          <Link to="/" className="about-explore-link">
            Explore books →
          </Link>
        </section>
      </main>

      <footer className="about-footer">
        The Reading Nook · CSC 481 · CSUDH
      </footer>
    </div>
  );
}

export default AboutPage;