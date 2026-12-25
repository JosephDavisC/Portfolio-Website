import { Photo, YouTube } from '../parts';

export const headings: [id: string, title: string][] = [
  ['what-is-bc-hacks', 'What Is BC Hacks?'],
  ['five-months-planning', 'Five Months of Planning'],
  ['event-weekend', 'The Event Weekend'],
  ['what-i-learned', 'What I Learned'],
  ['closing-thoughts', 'Closing Thoughts'],
];

export default function BcHacks() {
  return (
    <>
      <p>
        After helping organize and launch BC Hacks 2024, I was invited to give a lecture at Bellevue College about what it
        actually takes to run a successful hackathon. This session was specially arranged for a group of 20+ Korean exchange
        students visiting from Korea, and it became one of my favorite moments of the summer. It was a chance to reflect on
        everything our team built together.
      </p>
      <h2 id="what-is-bc-hacks">What Is BC Hacks?</h2>
      <p>
        BC Hacks is Bellevue College's annual student-run hackathon, a weekend where students from all backgrounds come together
        to brainstorm, design, and build creative projects in just 48 hours. It's completely beginner-friendly and organized by a
        collaboration of five student clubs: BC Tech Club, ACM, Innovators Hub, AI Ethics Club, and Filmmaking Club.
      </p>
      <Photo
        src="/article_media/bc-hacks-2024/Clubs.webp"
        max={1400}
        alt="Collaborating student clubs"
        caption="Five student clubs collaborated to make BC Hacks possible"
      />
      <p>
        The goal is simple: create a space that empowers students to innovate, learn new tools, and connect with mentors and
        industry professionals.
      </p>
      <Photo
        src="/article_media/bc-hacks-2024/Group_Photo.webp"
        max={1400}
        alt="BC Hacks 2024 participants and organizers"
        caption="BC Hacks 2024 participants and organizers"
      />
      <h2 id="five-months-planning">Five Months of Planning</h2>
      <p>Running a hackathon sounds exciting, but it's really a five-month journey of planning, coordination, and teamwork.</p>
      <h3 id="month-1-initial-planning">Month 1: Initial Planning</h3>
      <p>
        We formed the organizing team, brainstormed the theme, and reached out to potential judges and mentors. Our vision was
        clear: make BC Hacks open to everyone, not just computer science majors.
      </p>
      <Photo
        src="/article_media/bc-hacks-2024/Team.webp"
        max={1400}
        alt="BC Hacks organizing team"
        caption="The organizing team behind BC Hacks 2024"
      />
      <h3 id="month-2-logistics-budgeting">Month 2: Logistics &amp; Budgeting</h3>
      <p>
        We secured Room U301 as our venue, drafted a budget of around $31,000, and set up communication platforms for the teams.
        Every small detail, from tables to name tags, needed careful planning.
      </p>
      <div className="pair">
        <Photo
          src="/article_media/bc-hacks-2024/Venue.webp"
          max={1000}
          alt="BC Hacks venue setup in Room U301"
          caption="The venue setup in Room U301, ready for participants"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Room_Layout.webp"
          max={1000}
          alt="Event room layout planning"
          caption="Planning the room layout for the event"
        />
      </div>
      <h3 id="month-3-outreach-workshops">Month 3: Outreach &amp; Workshops</h3>
      <p>
        Marketing kicked off, mentors confirmed, and judges finalized. We sent out judging rubrics and began preparing workshops
        like Intro to AI, Intro to API, and Intro to Git with guest speakers from Amazon, Google, and Microsoft.
      </p>
      <div className="pair">
        <Photo
          src="/article_media/bc-hacks-2024/Marketing.webp"
          max={1000}
          alt="BC Hacks marketing and outreach"
          caption="Marketing campaign and outreach materials"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Judging_Rubric.webp"
          max={1000}
          alt="Judging rubric for BC Hacks"
          caption="Judging rubric sent to judges and mentors"
        />
      </div>
      <h3 id="month-4-preparation">Month 4: Preparation</h3>
      <p>
        The website went live, schedules were finalized, and our food vendors were booked. Everything was starting to come
        together.
      </p>
      <div className="pair">
        <Photo
          src="/article_media/bc-hacks-2024/Schedule.webp"
          max={1000}
          alt="BC Hacks event schedule"
          caption="Finalized event schedule for the weekend"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Food_vendors.webp"
          max={1000}
          alt="Food vendors at BC Hacks"
          caption="Food vendors booked for the event"
        />
      </div>
      <h3 id="month-5-execution-prep">Month 5: Execution Prep</h3>
      <p>
        We tested equipment, trained volunteers, and ran a full dry-run of the event. It was a mix of nerves and excitement, but
        we were ready.
      </p>
      <h2 id="event-weekend">The Event Weekend</h2>
      <p>
        <strong>Day 1:</strong> Students checked in, grabbed swag bags, and joined hands-on workshops. Everyone was excited to
        learn and build.
      </p>
      <div className="pair">
        <Photo
          src="/article_media/bc-hacks-2024/Checkin.webp"
          max={1000}
          alt="Student check-in at BC Hacks"
          caption="Volunteers at the check-in desk ready to welcome participants"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Workshops.webp"
          max={1000}
          alt="Workshop session at BC Hacks"
          caption="Intro to API workshop with industry speakers"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Participants.webp"
          max={1000}
          alt="Students working on their projects"
          caption="Group Pictures!!"
        />
      </div>
      <p>
        <strong>Day 2:</strong> Teams pitched their projects to a panel of six judges and fourteen mentors from companies like
        Meta, T-Mobile, and Hiya. Submissions were done through DevPost, and each group had to present both slides and a live
        demo.
      </p>
      <div className="pair">
        <Photo
          src="/article_media/bc-hacks-2024/Judging_1.webp"
          max={1000}
          alt="Teams presenting to judges"
          caption="Teams presenting their projects to judges"
        />
        <Photo
          src="/article_media/bc-hacks-2024/Judging_2.webp"
          max={1000}
          alt="Project demonstrations"
          caption="Live project demonstrations and Q&A"
        />
      </div>
      <p>By the end of the second day, we announced winners for the three tracks:</p>
      <ul>
        <li>Business &amp; Innovation</li>
        <li>Personal Development &amp; Wellness</li>
        <li>Education &amp; Accessibility</li>
      </ul>
      <Photo
        src="/article_media/bc-hacks-2024/Winners.webp"
        max={1400}
        alt="BC Hacks 2024 award ceremony"
        caption="Celebrating the winning teams at BC Hacks 2024"
      />
      <p>
        Our club filmed the whole weekend and cut it into a timelapse: setup, check-in, the workshops, teams working through the
        night, and the award ceremony, compressed into a few minutes. It is the closest thing to being in the room.
      </p>
      <figure>
        <YouTube id="a9VI0c_ta3s" title="BCHACKS 2024 timelapse, filmed and edited by BC Tech Club" label="Play the timelapse" />
        <figcaption>BCHACKS 2024 timelapse, filmed and edited by BC Tech Club</figcaption>
      </figure>
      <p>
        But honestly, the best part wasn't the prizes. It was seeing students collaborate, learn from mentors, and make something
        they were proud of.
      </p>
      <h2 id="what-i-learned">What I Learned</h2>
      <p>
        BC Hacks taught me that organizing an event like this is just as challenging as building a project in it. Coordinating
        across multiple clubs meant balancing ideas, responsibilities, and timelines. It pushed me to lead meetings, manage
        deadlines, and communicate effectively.
      </p>
      <p>
        More importantly, it showed me how powerful community can be. Mentors gave real-world advice, judges shared career
        insights, and students supported each other through every bug and crash.
      </p>
      <h2 id="closing-thoughts">Closing Thoughts</h2>
      <p>
        If you're thinking of organizing a hackathon yourself, do it. Start small, stay consistent, and keep your team motivated.
        The impact you create will be bigger than you think.
      </p>
    </>
  );
}
