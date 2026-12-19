"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Columns3, LayoutGrid, Plus, ChevronDown, Copy, Download, Star, Terminal, X } from "lucide-react";
import { packageNames, projectPath, repository, projects, type Project } from "@/lib/projects";
import { github, GitHub, Npm } from "./brand";
import {ProjectArt} from "./project-art";
import type { Metrics } from "@/lib/metrics";

// ReactUse has its own site linked in the navigation. Keep it in ecosystem totals.
const catalogProjects = projects.filter(({ id }) => id !== "reactuse");
const filters = ["All", "Packages", "Tools"] as const;

function InstallButton({ command, onBlocked }: { command: string; onBlocked?: () => void }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2200);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("Copied");
    } catch {
      if (onBlocked) onBlocked();
      else setStatus("Select the command to copy it manually");
    }
  }

  return (
    <button type="button" aria-label={`Copy ${command}`} title={`Copy ${command}`} onClick={copy}>
      {status === "Copied" ? (
        <Check size={16} />
      ) : onBlocked ? (
        <Terminal size={15} />
      ) : (
        <Copy size={16} />
      )}
      <span role="status">{status || (onBlocked ? "Install" : "")}</span>
    </button>
  );
}

type CardProps = { project: Project; metrics: Metrics };

function ProjectCard({project,metrics,preview,expanded=false}:CardProps & {preview?:()=>void;expanded?:boolean}) {
  const titleId = useId();
  const { id, type, name, docs } = project;
  const dialog = useRef<HTMLDialogElement>(null);
  const repo = repository(project);
  const packages = packageNames(project);
  const command = (pkg: string) => `npm i ${type === "Tools" ? "-D " : ""}${pkg}`;
  const showCommands = () => dialog.current?.showModal();
  const downloads = packages.reduce((sum, key) => sum + metrics.npm.downloads[key], 0);
  const wide = ["apicraft", "fetches", "autotest", "testids", "tsconfig", "vitest"].includes(id);

  return (
    <article className="project-card" data-project={id} data-wide={wide} data-compact={!!project.short}>
      <Link href={docs} aria-label={`${name} documentation`} className="card-link">
        {preview && <ProjectArt project={project}/> }
        <h3>
          {!preview && <Image
            className="card-art"
            src={`/projects/${id}.webp`}
            alt=""
            width={88}
            height={88}
            unoptimized
          />}
          {name} <ArrowUpRight strokeWidth={1.6} />
        </h3>
        <p className="card-summary">{project.summary}</p>
        {expanded && <p className="card-detail">{project.detail}</p>}
        {project.short && <p className="card-short">{project.short}</p>}
        <div className="card-stats">
          <span title={`npm downloads, ${metrics.npm.start} — ${metrics.npm.end}`}>
            <Download />
            <span>
              {downloads.toLocaleString("en-US")}
              <span className="card-period"> / week</span>
              <span className="card-period-short">/wk</span>
            </span>
          </span>
          {repo !== "core" && (
            <span title="GitHub stars">
              <Star />
              {metrics.github.stars[repo]}
            </span>
          )}
        </div>
      </Link>
      {preview && <button className="preview-toggle" type="button" onClick={preview}
        aria-label={expanded ? "Close preview" : `Preview ${name}`} aria-haspopup={expanded ? undefined : "dialog"}
        title={expanded ? "Close preview" : "Preview project"}><Plus size={20}/></button>}
      <div className="card-actions">
        <a
          href={`${github}/${projectPath(project)}`}
          aria-label={`${name} on GitHub`}
          title="GitHub"
        >
          <GitHub />
        </a>
        <a
          href={`https://www.npmjs.com/package/${packages[0]}`}
          aria-label={`${packages[0]} on npm`}
          title={`${packages[0]} on npm`}
        >
          <Npm />
        </a>
        <div className="card-install">
          <InstallButton command={command(packages[0])} onBlocked={showCommands} />
          {packages.length > 1 && (
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`All ${name} packages`}
              title="All packages"
              onClick={showCommands}
            >
              <ChevronDown size={14} />
            </button>
          )}
        </div>
      </div>
      <dialog
        className="project-install"
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="project-details">
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
          <h3 id={titleId}>Install {name}</h3>
          <p>{project.detail}</p>
          {packages.map((pkg) => (
            <div className="package-install" key={pkg}>
              <div className="install">
                <code>{command(pkg)}</code>
                <InstallButton command={command(pkg)} />
              </div>
              <a href={`https://www.npmjs.com/package/${pkg}`}>
                npm <ArrowUpRight size={14} />
              </a>
            </div>
          ))}
        </div>
      </dialog>
    </article>
  );
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ProjectSlide(props:CardProps) {
  const slot = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const motion = useRef<Animation | null>(null);
  const [expanded, setExpanded] = useState(false);

  useLayoutEffect(() => {
    if (!expanded) return;
    const modal = dialog.current!;
    const start = slot.current!.getBoundingClientRect();
    modal.showModal();
    const end = modal.getBoundingClientRect();
    // The dialog stays centered as its box grows. Offset its center back to the slot.
    const dx = start.left + start.width/2 - end.left - end.width/2;
    const dy = start.top + start.height/2 - end.top - end.height/2;
    if(!reducedMotion()){
      motion.current = modal.animate([
        {width:start.width+"px",height:start.height+"px",transform:`translate(${dx}px,${dy}px)`},
        {width:end.width+"px",height:end.height+"px",transform:"translate(0,0)"}
      ],{duration:680,easing:"cubic-bezier(.68,0,.18,1)",fill:"both"});
      // Release the animated dimensions so a resized viewport can reflow the preview.
      motion.current.onfinish = () => {if(motion.current) motion.current.effect!.updateTiming({fill:"backwards"});};
    }
    modal.dataset.open = "true";
    return () => {
      motion.current?.cancel();
      motion.current=null;
      modal.close();
    };
  },[expanded]);

  function close(){
    const modal=dialog.current!;
    if (modal.dataset.open !== "true") return;
    modal.dataset.open="false";
    const animation=motion.current;
    if(!animation || reducedMotion()) {setExpanded(false);return;}
    animation.onfinish=()=>setExpanded(false);
    animation.reverse();
  }

  return <div className="project-slot" ref={slot}>
    <ProjectCard {...props} preview={()=>setExpanded(true)}/>
    {expanded && <dialog ref={dialog} className="project-preview" aria-label={`${props.project.name} preview`}
      onCancel={(event)=>{event.preventDefault();close();}}
      onClick={event=>{if(event.target===event.currentTarget) close();}}>
      <ProjectCard {...props} expanded preview={close}/>
    </dialog>}
  </div>
}

function Gallery({items,metrics}: {items:Project[];metrics:Metrics}) {
  const track=useRef<HTMLDivElement>(null);
  const [grid,setGrid]=useState(false);
  const [page,setPage]=useState(0);
  const [columns,setColumns]=useState(3);
  const count=Math.ceil(items.length/columns);
  useEffect(()=>{
    const rail=track.current;
    if(!rail) return;
    const measure=()=>{
      const perView=Math.round(rail.clientWidth/rail.children[0].clientWidth);
      if(!perView) return;
      setColumns(perView);
      const maximum=rail.scrollWidth-rail.clientWidth;
      const last=Math.ceil(items.length/perView)-1;
      setPage(rail.scrollLeft >= maximum-2 ? last : Math.round(rail.scrollLeft/rail.clientWidth));
    };
    const observer=new ResizeObserver(measure);
    observer.observe(rail);
    rail.addEventListener("scroll",measure);
    measure();
    return ()=>{observer.disconnect();rail.removeEventListener("scroll",measure);};
  },[items,grid]);

  function move(index:number){
    const rail=track.current!;
    const target=Math.min(count-1,Math.max(0,index));
    const first=rail.children[target*columns] as HTMLElement;
    const left=Math.min(first.offsetLeft,rail.scrollWidth-rail.clientWidth);
    const direction=Math.sign(left-rail.scrollLeft);
    const instant=reducedMotion();
    rail.scrollTo({left,behavior:instant?"instant":"smooth"});
    if(instant || !direction) return;
    // Open a little space between consecutive cards as the group moves.
    Array.from(rail.children).forEach((child,i)=>{
      const offset=(i - Math.min(target*columns,items.length-columns) - (columns-1)/2)*24;
      child.firstElementChild?.animate([{translate:"0px"},{translate:`${Math.max(-55,Math.min(55,offset))}px`},{translate:"0px"}],{duration:650,easing:"ease-in-out"});
    });
  }

  return <>
    <div className="gallery-controls">
      {!grid && <>
        <button type="button" aria-label="Previous projects" disabled={page===0} onClick={()=>move(page-1)}><ArrowLeft/></button>
        <div className="gallery-pages">
          {Array.from({length:count},(_,i)=><button key={i} type="button" aria-label={`Projects page ${i+1}`} aria-current={page===i?"page":undefined} onClick={()=>move(i)}/>)}
        </div>
        <button type="button" aria-label="Next projects" disabled={page===count-1} onClick={()=>move(page+1)}><ArrowRight/></button>
      </>}
      <button type="button" className="gallery-switch" aria-label={grid?"Show carousel":"Show grid"} title={grid?"Show carousel":"Show grid"} onClick={()=>setGrid(!grid)}>
        {grid?<Columns3/>:<LayoutGrid/>}
      </button>
    </div>
    {grid ? <div className="project-grid">
      {items.map(project=><ProjectCard key={project.id} project={project} metrics={metrics}/>)}
    </div> : <div className="project-track" ref={track} role="region" aria-label="Project carousel" tabIndex={0}
      onKeyDown={event=>{
        if(dialogOpen() || !["ArrowLeft","ArrowRight"].includes(event.key))return;
        event.preventDefault();
        move(page+(event.key==="ArrowLeft"?-1:1));
      }}>
        {items.map(project=><ProjectSlide key={project.id} project={project} metrics={metrics}/>)}
    </div>}
  </>;
}

function dialogOpen(){return document.querySelector("dialog[open]");}

export function Catalog({metrics}:{metrics:Metrics}) {
  const [filter,setFilter]=useState<(typeof filters)[number]>("All");
  const visible=catalogProjects.filter(p=>filter==="All"||p.type===filter);
  return <section className="catalog" id="projects">
    <div className="wrap">
      <div className="catalog-bar">
        <h2>Projects <sup aria-live="polite">({visible.length})</sup></h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map(value=><button key={value} onClick={()=>setFilter(value)} aria-pressed={filter===value}>{value}</button>)}
        </div>
      </div>
      <Gallery items={visible} metrics={metrics} key={filter}/>
    </div>
  </section>;
}
