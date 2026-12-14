import { useEffect, useState } from 'react';
import { useSubmission } from '../../hooks/useSubmission';
import {
  DISPLAY_NAME_MAX_LENGTH,
  displayNameProblemOf,
} from '../../kit/prebuilt/auth/validation/displayNameProblemOf';
import type { ProfilePageLabels } from '../../kit/prebuilt/auth/profile/ProfilePageLabels';
import { AccountButton, AccountField, AccountHeading, AccountNotice, ErrorSummary } from '../../ui';

export interface DisplayNameSectionProps {
  readonly labels: ProfilePageLabels;
  /** The name the account has now. */
  readonly displayName: string;
  readonly onSave: (displayName: string) => Promise<void>;
  readonly describeError: (error: unknown) => string;
}

/** The name the account is shown under: edited here, saved on its own. */
export function DisplayNameSection({
  labels,
  displayName,
  onSave,
  describeError,
}: DisplayNameSectionProps) {
  const [value, setValue] = useState(displayName);
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const submission = useSubmission(describeError);

  // The account's name changed under the form (another save, a reload): what is shown follows it.
  useEffect(() => setValue(displayName), [displayName]);

  const save = (): void => {
    const name = value.trim();
    const found = displayNameProblemOf(name);
    const message =
      found === 'empty'
        ? labels.displayNameEmpty
        : found === 'long'
          ? labels.displayNameLong(DISPLAY_NAME_MAX_LENGTH)
          : undefined;
    setProblem(message);
    setSaved(false);
    if (message !== undefined) return;
    void submission.run(() => onSave(name)).then(setSaved);
  };

  return (
    <>
      <AccountHeading level="section">{labels.detailsHeading}</AccountHeading>
      <ErrorSummary labels={labels.errorSummary} failure={submission.failure} />
      <AccountField
        label={labels.displayName}
        value={value}
        onChangeText={(next) => {
          setValue(next);
          setSaved(false);
        }}
        error={problem}
        autoComplete="name"
        textContentType="name"
        returnKeyType="done"
        onSubmitEditing={save}
        editable={!submission.busy}
      />
      <AccountButton
        label={submission.busy ? labels.savingDetails : labels.saveDetails}
        busy={submission.busy}
        onPress={save}
      />
      {saved ? <AccountNotice>{labels.detailsSaved}</AccountNotice> : null}
    </>
  );
}
