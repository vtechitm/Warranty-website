import { UserRound } from "lucide-react";

/** Right end of the brand pages' masthead: the labs' way into their portal, then the lookup every visitor needs. */
export function MastActions({ lookupHref }: { lookupHref: string }) {
  return (
    <div className="bp-mast__actions">
      {/* /lab asks for sign-in when needed and opens the portal directly for a lab that is signed in. */}
      <a href="/lab" rel="nofollow" className="bp-mast__lab" aria-label="Đăng nhập labo">
        <UserRound aria-hidden="true" />
        <span className="bp-mast__lab-long">Đăng nhập labo</span>
        <span className="bp-mast__lab-short">Labo</span>
      </a>
      <a href={lookupHref} className="bp-btn bp-mast__action">Tra cứu mã</a>
    </div>
  );
}
