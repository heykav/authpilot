import AuthPilot from "@/components/authpilot";
export default async function GuidePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <AuthPilot initialSlug={slug}/>}
