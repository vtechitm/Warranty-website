import { UserRound } from "lucide-react";

/** Right end of the brand pages' masthead: the clinics' sign-in while the rewards programme runs, the labs' way into their portal, then the lookup every visitor needs. */
export function MastActions({ clinics = false }: { clinics?: boolean }) {
  return (
    <div className={clinics ? "bp-mast__actions bp-mast__actions--three" : "bp-mast__actions"}>
      {/* The sign-in page sends a clinic that is already signed in straight to its own area. */}
      {clinics && (
        <a href="/nha-khoa/dang-nhap" rel="nofollow" className="bp-mast__lab" aria-label="Đăng nhập nha khoa">
          <UserRound aria-hidden="true" />
          <span className="bp-mast__lab-long">Đăng nhập nha khoa</span>
          <span className="bp-mast__lab-short">Nha khoa</span>
        </a>
      )}
      {/* /lab asks for sign-in when needed and opens the portal directly for a lab that is signed in. */}
      <a href="/lab" rel="nofollow" className="bp-mast__lab" aria-label="Đăng nhập labo">
        <UserRound aria-hidden="true" />
        <span className="bp-mast__lab-long">Đăng nhập labo</span>
        <span className="bp-mast__lab-short">Labo</span>
      </a>
      {/* Opens LookupDialog, which every brand page carries. */}
      <a href="#tra-cuu" className="bp-btn bp-mast__action"><span>Tra cứu<span className="bp-mast__action-more"> mã</span></span></a>
    </div>
  );
}
