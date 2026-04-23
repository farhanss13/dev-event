import Image from "next/image"
import Link from "next/link"

interface Props {
    title: string,
    image: string,
    slug: string,
    location: string,
    date: string,
    time: string
}
const EventCard = ({title,image,slug,location,date,time}:Props) => {
  return (
    <Link href={"/events"} id="event-card">
        <Image src={image} alt="Event-Image" width={410} height={300} className="poster"/>
        <div className="flex flex-row gap-2">
            <Image alt="location" src={"/pin.svg"} width={14} height={14}/>
            <p>{location}</p>
        </div>
        <div className="datetime">
            <div className="flex flex-row gap-2">
            <Image alt="calendar" src={"/calendar.svg"} width={14} height={14}/>
            <p>{date}</p>
        </div>
        <div className="flex flex-row gap-2">
            <Image alt="time" src={"/clock.svg"} width={14} height={14}/>
            <p>{time}</p>
        </div>
        </div>
        <p className="title">{title}</p>

    </Link>    

  )
}

export default EventCard