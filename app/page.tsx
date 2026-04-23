import EventCard from "@/components/EventCard"
import Explorebtn from "@/components/Explorebtn"
import { events } from "@/lib/constants"


const page = () => {
  return (
    <section>
      <h1 className="text-center">The Hub For Every Dev Event <br /> You Can't Miss</h1>
      <p className="text-center m-10"> Hackathons, Meetups, Conferences, All in One Place</p>
      <Explorebtn/>
      <div className="mt-20 -space-y-7">
        <h3>Featured Events</h3>
        <ul className="events  mt-10 list-none">
          {
            events.map((event)=>(<li key={event.title}>
              <EventCard {...event}/>
            </li>))
          } 

        </ul>
      </div>
    </section>
  )
}

export default page