import { Clock3, CodeXml, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { Blueprint } from "./blueprint";
import { ContactSection } from "./contact-section";

export function HeroSection() {
  return (
    <header id="overview">
      <div className="dimension" aria-hidden="true">
        <span>768</span>
      </div>
      <div className="drawing">
        <Blueprint />
        <div className="identity">
          <Image
            priority
            src="/profile.jpg"
            width={160}
            height={160}
            alt="Harshwardhan Patil’s GitHub avatar"
          />
          <div className="nameplate">
            <h1>Harshwardhan Patil</h1>
            <p>Software engineer · ML infrastructure</p>
          </div>
        </div>
      </div>
      <div className="hatch" aria-hidden="true" />
      <div className="profile-facts">
        <span>
          <CodeXml />
          Software engineer @<a href="https://www.swiggy.com/">Swiggy</a>
        </span>
        <span>
          <Clock3 />
          UTC +05:30
        </span>
        <span>
          <MapPin />
          Bengaluru, India
        </span>
        <span>
          <Mail />
          <a href="mailto:humpatil1@gmail.com">humpatil1@gmail.com</a>
        </span>
      </div>
      <ContactSection />
    </header>
  );
}
