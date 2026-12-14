import type { ChangePasswordPanelLabels } from "../change-password/ChangePasswordPanelLabels";
import type { DetailsSectionLabels } from "./details/DetailsSectionLabels";
import type { EmailSectionLabels } from "./email/EmailSectionLabels";
import type { LoadErrorNoticeLabels } from "./loading/LoadErrorNoticeLabels";
import type { ProfileSkeletonLabels } from "./loading/ProfileSkeletonLabels";
import type { SignInMethodsSectionLabels } from "./sign-in-methods/SignInMethodsSectionLabels";

/**
 * The words of the profile page: its own title and those of every section, in one flat object, so a host can
 * override any one of them with a partial and the page hands each section the same object.
 */
export interface ProfilePageLabels
  extends
    DetailsSectionLabels,
    EmailSectionLabels,
    ChangePasswordPanelLabels,
    SignInMethodsSectionLabels,
    ProfileSkeletonLabels,
    LoadErrorNoticeLabels {
  readonly title: string;
  /** Accessible name of the strip of tabs the sections stand under. */
  readonly tabsLabel: string;
  /** The tab of who the person is: their name and whatever an app adds about them. */
  readonly tabProfile: string;
  /** The tab of how the person signs in: email address, password and linked accounts. */
  readonly tabSecurity: string;
}
