import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ApiClientError, apiFetch } from "../../api";
import { RatingDots } from "../../components/pulse/RatingDots";

type RatingQuestionSummary = {
  questionId: number;
  prompt: string;
  type: "RATING";
  rating: {
    average: number | null;
    distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
  };
};

type ChoiceQuestionSummary = {
  questionId: number;
  prompt: string;
  type: "SINGLE_CHOICE";
  choice: { options: Array<{ optionId: number; label: string; count: number }> };
};
type MultiChoiceQuestionSummary = {
  questionId: number;
  prompt: string;
  type: "MULTI_CHOICE";
  multiChoice: { answeredCount: number; options: Array<{ optionId: number; label: string; count: number }> };
};
type TextQuestionSummary = { questionId: number; prompt: string; type: "TEXT"; text: { answeredCount: number } };

type VisibleSummary = {
  surveyId: number;
  status: string;
  mode?: "IDENTIFIED" | "ANONYMOUS";
  suppressed?: false;
  responseCount: number;
  responseRate?: { respondedEligible: number; eligible: number; percent: number | null };
  questions: Array<RatingQuestionSummary | ChoiceQuestionSummary | MultiChoiceQuestionSummary | TextQuestionSummary>;
};
type Summary = VisibleSummary | { surveyId: number; status: string; mode: "ANONYMOUS"; suppressed: true };

type Analysis = {
  selection: { section: string | number; textQuestionId: number | null; limit: number };
  sections: Array<{ id: number; label: string }>;
  summary: Summary;
  textQuestions: Array<{ id: number; position: number; prompt: string }>;
  selectedTextQuestionId: number | null;
  textPage: { values: string[]; nextCursor: string | null };
};

function IdentifiedCsvDownload({ surveyId }: { surveyId: number }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => () => activeRequest.current?.abort(), []);

  async function download() {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(true);
    setError("");
    const fallback = "Could not download the CSV. Try again.";
    try {
      const result = await fetch(`/api/owner/surveys/${surveyId}/export.csv`, {
        credentials: "include",
        headers: { Accept: "text/csv" },
        signal: controller.signal
      });
      if (!result.ok) {
        const failure = await result.json().catch(() => null) as { error?: { message?: string } } | null;
        throw new Error(failure?.error?.message || fallback);
      }
      if (!(result.headers.get("content-type") ?? "").startsWith("text/csv")) throw new Error(fallback);
      const file = await result.blob();
      if (controller.signal.aborted) return;
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `classpulse-survey-${surveyId}.csv`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    } catch (reason) {
      if (!controller.signal.aborted) {
        setError(reason instanceof Error && !(reason instanceof TypeError) ? reason.message : fallback);
      }
    } finally {
      activeRequest.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="cp-card p-3 mt-3" aria-label="CSV export">
      <p>This CSV includes respondent names and emails.</p>
      <button type="button" className="btn btn-outline-primary" onClick={() => void download()} disabled={pending}>
        Download CSV
      </button>
      {pending && <p className="mt-2 mb-0" role="status">Preparing CSV…</p>}
      {error && <p className="alert alert-danger mt-2 mb-0" role="alert">{error}</p>}
    </section>
  );
}

export function SurveySummaryPage() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [legacySummary, setLegacySummary] = useState<Summary | null>(null);
  const [analysisUnavailableForSurvey, setAnalysisUnavailableForSurvey] = useState(false);
  const [sections, setSections] = useState<Analysis["sections"]>([]);
  const [textQuestions, setTextQuestions] = useState<Analysis["textQuestions"]>([]);
  const [selectedTextQuestionId, setSelectedTextQuestionId] = useState<number | null>(null);
  const [textQuestionId, setTextQuestionId] = useState<number | null>(null);
  const [section, setSection] = useState("all");
  const [textValues, setTextValues] = useState<string[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [failedMoreCursor, setFailedMoreCursor] = useState<string | null>(null);
  const [retryVersion, setRetryVersion] = useState(0);
  const activeRequest = useRef<AbortController | null>(null);
  const requestSequence = useRef(0);
  const filterTouched = useRef(false);
  const previousSurveyId = useRef(id);

  useEffect(() => {
    const surveyChanged = previousSurveyId.current !== id;
    if (surveyChanged) {
      previousSurveyId.current = id;
      filterTouched.current = false;
      setSection("all");
      setTextQuestionId(null);
      setSelectedTextQuestionId(null);
      setSections([]);
      setTextQuestions([]);
      setLegacySummary(null);
      setAnalysisUnavailableForSurvey(false);
    }
    if (!id) return;
    activeRequest.current?.abort();
    const controller = new AbortController();
    const sequence = ++requestSequence.current;
    activeRequest.current = controller;
    const requestSection = surveyChanged ? "all" : section;
    const requestTextQuestionId = surveyChanged ? null : textQuestionId;
    const params = new URLSearchParams({ section: requestSection });
    if (requestTextQuestionId !== null) params.set("textQuestionId", String(requestTextQuestionId));
    setLoading(true);
    setLoadingMore(false);
    setError("");
    setFailedMoreCursor(null);
    setAnalysis(null);
    setLegacySummary(null);
    setAnalysisUnavailableForSurvey(false);
    setTextValues([]);
    setNextCursor(null);
    let legacyFromResponse: Summary | null = null;

    apiFetch<{ analysis?: Analysis; summary?: Summary }>("/api/owner/surveys/" + id + "/analysis?" + params.toString(), {
      signal: controller.signal
    }).then(result => {
      if (sequence !== requestSequence.current) return;
      if (!result?.analysis) {
        if (result?.summary && !filterTouched.current && requestSection === "all" && requestTextQuestionId === null) {
          legacyFromResponse = result.summary;
          setLegacySummary(result.summary);
        }
        throw new Error("Analysis response did not contain the analysis data.");
      }
      setAnalysis(result.analysis);
      setLegacySummary(null);
      setAnalysisUnavailableForSurvey(false);
      setSections(result.analysis.sections);
      setTextQuestions(result.analysis.textQuestions);
      setSelectedTextQuestionId(result.analysis.selectedTextQuestionId);
      setTextValues(result.analysis.textPage.values);
      setNextCursor(result.analysis.textPage.nextCursor);
    }).catch(async (reason: unknown) => {
      if (controller.signal.aborted || sequence !== requestSequence.current) return;
      const unavailable = reason instanceof ApiClientError && reason.code === "ANALYSIS_NOT_AVAILABLE";
      setAnalysisUnavailableForSurvey(unavailable);
      setError(unavailable
        ? "Section and text analysis are not available for this anonymous survey."
        : reason instanceof ApiClientError ? reason.message : "Could not load analysis. Try again.");
      const canUseLegacySummary = !filterTouched.current && requestSection === "all" && requestTextQuestionId === null;
      if (canUseLegacySummary && legacyFromResponse === null) {
        try {
          const fallback = await apiFetch<{ summary: Summary }>("/api/owner/surveys/" + id + "/summary", {
            signal: controller.signal
          });
          if (sequence === requestSequence.current && !controller.signal.aborted) {
            setLegacySummary(fallback.summary);
            if (unavailable) setError("");
          }
        } catch {
          // Keep the analysis error visible if the legacy summary is also unavailable.
        }
      }
    }).finally(() => {
      if (sequence === requestSequence.current) {
        setLoading(false);
        if (activeRequest.current === controller) activeRequest.current = null;
      }
    });

    return () => {
      controller.abort();
      if (requestSequence.current === sequence) requestSequence.current += 1;
      if (activeRequest.current === controller) activeRequest.current = null;
    };
  }, [id, section, textQuestionId, retryVersion]);
  function clearCurrentResults() {
    activeRequest.current?.abort();
    requestSequence.current += 1;
    setAnalysis(null);
    setLegacySummary(null);
    setTextValues([]);
    setNextCursor(null);
    setFailedMoreCursor(null);
    setError("");
    setLoading(true);
    setLoadingMore(false);
  }

  function errorMessage(reason: unknown, fallback: string): string {
    return reason instanceof ApiClientError ? reason.message : fallback;
  }

  async function loadMore(cursor: string | null = nextCursor) {
    if (!id || !cursor || loadingMore || !analysis) return;
    activeRequest.current?.abort();
    const controller = new AbortController();
    const sequence = ++requestSequence.current;
    activeRequest.current = controller;
    const params = new URLSearchParams({
      section,
      limit: String(analysis.selection.limit),
      cursor
    });
    const currentQuestionId = textQuestionId ?? selectedTextQuestionId;
    if (currentQuestionId !== null) params.set("textQuestionId", String(currentQuestionId));
    setLoadingMore(true);
    setError("");
    setFailedMoreCursor(null);
    try {
      const result = await apiFetch<{ analysis: Analysis }>(
        "/api/owner/surveys/" + id + "/analysis?" + params.toString(),
        { signal: controller.signal }
      );
      if (sequence !== requestSequence.current) return;
      setAnalysis(result.analysis);
      setTextValues(current => [...current, ...result.analysis.textPage.values]);
      setNextCursor(result.analysis.textPage.nextCursor);
    } catch (reason: unknown) {
      if (controller.signal.aborted || sequence !== requestSequence.current) return;
      setError(errorMessage(reason, "Could not load more answers. Try again."));
      const rejectedCursor = reason instanceof ApiClientError &&
        reason.status === 400 &&
        reason.code === "VALIDATION_ERROR" &&
        reason.details?.some(detail => detail.field === "cursor") === true;
      setFailedMoreCursor(rejectedCursor ? null : cursor);
    } finally {
      if (sequence === requestSequence.current) {
        setLoadingMore(false);
        if (activeRequest.current === controller) activeRequest.current = null;
      }
    }
  }

  function retry() {
    if (failedMoreCursor !== null) {
      void loadMore(failedMoreCursor);
      return;
    }
    setRetryVersion(version => version + 1);
  }

  function changeSection(value: string) {
    if (value === section) return;
    filterTouched.current = true;
    clearCurrentResults();
    setSection(value);
  }

  function changeTextQuestion(value: string) {
    const questionId = value === "" ? null : Number(value);
    if (questionId === textQuestionId) return;
    filterTouched.current = true;
    clearCurrentResults();
    setSelectedTextQuestionId(questionId);
    setTextQuestionId(questionId);
  }

  const summary = analysis?.summary ?? legacySummary;

  return (
    <section aria-labelledby="summary-heading">
      <h1 id="summary-heading">Survey summary</h1>
      <div className="cp-card p-3 mt-3">
        <div className="row g-3">
          <div className="col-12 col-sm-6">
            <label className="form-label" htmlFor="analysis-section">Section</label>
            <select
              id="analysis-section"
              className="form-select"
              value={section}
              onChange={event => changeSection(event.target.value)}
              disabled={analysisUnavailableForSurvey}
            >
              <option value="all">All sections</option>
              <option value="unassigned">Unassigned at submission</option>
              {sections.map(item => <option key={item.id} value={String(item.id)}>{item.label}</option>)}
            </select>
          </div>
          <div className="col-12 col-sm-6">
            <label className="form-label" htmlFor="analysis-text-question">Text question</label>
            <select
              id="analysis-text-question"
              className="form-select"
              value={selectedTextQuestionId === null ? "" : String(selectedTextQuestionId)}
              onChange={event => changeTextQuestion(event.target.value)}
              disabled={textQuestions.length === 0 || analysisUnavailableForSurvey}
            >
              {textQuestions.length === 0
                ? <option value="">No text questions</option>
                : textQuestions.map((question, index) => (
                  <option key={question.id} value={String(question.id)} aria-label={question.prompt}>Text question {index + 1}</option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {loading && <p className="mt-3" role="status" aria-live="polite">Loading analysis…</p>}
      {error && (
        <div className="alert alert-danger mt-3" role="alert">
          <p className="mb-2">{error}</p>
          <button type="button" className="btn btn-outline-danger" onClick={retry} disabled={loading}>
            Retry
          </button>
        </div>
      )}

      {!loading && summary?.suppressed && (
        <p className="cp-card p-3 mt-3" role="status">Anonymous results are available after five submissions.</p>
      )}
      {!loading && summary && !summary.suppressed && (
        <>
          {analysis && <p className="small fw-semibold mb-2">Identified survey</p>}
          <p className="cp-card p-3 mt-3" aria-label={"Response count: " + summary.responseCount}>
            <strong>Responses:</strong> {summary.responseCount}
          </p>
          {summary.responseRate && (
            <section className="cp-card p-3 mb-3" aria-labelledby="rate-heading">
              <h2 id="rate-heading" className="h5">Current roster response rate</h2>
              {summary.responseRate.percent === null ? <p>No eligible respondents</p> : (
                <p>{summary.responseRate.percent}% · {summary.responseRate.respondedEligible} of {summary.responseRate.eligible}</p>
              )}
              <p className="cp-muted mb-0">Roster changes can change this rate. Saved responses remain in the totals above.</p>
            </section>
          )}
          {summary.responseCount === 0 && <p className="cp-muted">No responses yet</p>}
          {summary.mode === "ANONYMOUS" && <p className="cp-muted">Anonymous survey · Whole-survey results</p>}
          {summary.mode !== "ANONYMOUS" && summary.status !== "DRAFT" && (
            summary.questions.some(question => question.type === "TEXT" || question.type === "MULTI_CHOICE")
              ? <p className="cp-muted">CSV download currently supports rating and single-choice surveys.</p>
              : <IdentifiedCsvDownload key={summary.surveyId} surveyId={summary.surveyId} />
          )}

          {analysis && (<section className="cp-card p-3 p-sm-4 mb-3" aria-labelledby="text-answers-heading">
            <h2 id="text-answers-heading" className="h5">Text answers</h2>
            <p className="cp-muted">Saved text from identified responses. Respondent names and emails are not shown.</p>
            {selectedTextQuestionId === null
              ? <p className="mb-0">This survey has no text questions.</p>
              : textValues.length === 0
                ? <p className="mb-0">No text responses for this selection.</p>
                : (
                  <ul className="list-unstyled d-grid gap-2 mb-0" aria-label="Text answers">
                    {textValues.map((value, index) => (
                      <li
                        key={String(index) + ":" + String(value.length)}
                        className="border rounded p-2"
                        style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                      >
                        {value}
                      </li>
                    ))}
                  </ul>
                )}
            {nextCursor !== null && (
              <button
                type="button"
                className="btn btn-outline-primary mt-3"
                onClick={() => void loadMore()}
                disabled={loading || loadingMore}
              >
                {loadingMore ? "Loading more…" : "Load more"}
              </button>
            )}
            {loadingMore && <p role="status" aria-live="polite" className="mt-2 mb-0">Loading more answers…</p>}
          </section>)}

          <div className="d-grid gap-3">
            {summary.questions.map(question => {
              const textQuestionIndex = question.type === "TEXT"
                ? textQuestions.findIndex(textQuestion => textQuestion.id === question.questionId)
                : -1;
              return (
                <article className="cp-card p-3 p-sm-4" key={question.questionId}>
                  <h2 className="h4">
                    {textQuestionIndex >= 0 && `Text question ${textQuestionIndex + 1}: `}
                    {question.prompt}
                  </h2>
                {question.type === "RATING" ? (
                  <div>
                    <p className="mb-1">
                      Average: <strong>{question.rating.average === null ? "—" : question.rating.average.toFixed(2)}</strong>
                    </p>
                    <div role="group" aria-label={"Rating summary for " + question.prompt}>
                      <RatingDots value={question.rating.average} name={"summary-" + question.questionId} readOnly />
                    </div>
                    <dl className="row mb-0 mt-2">
                      {(["1", "2", "3", "4", "5"] as const).map(rating => (
                        <div className="col-4 col-sm-2" key={rating}>
                          <dt>Rating {rating}</dt>
                          <dd>{question.rating.distribution[rating]}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : question.type === "TEXT" ? (
                  <p className="mb-0">Answered: <strong>{question.text.answeredCount}</strong></p>
                ) : (
                  (() => {
                    const choice = question.type === "MULTI_CHOICE" ? question.multiChoice : question.choice;
                    const denominator = question.type === "MULTI_CHOICE" ? question.multiChoice.answeredCount : summary.responseCount;
                    return <ul className="list-unstyled mb-0">
                      {choice.options.map(option => {
                        const width = denominator === 0 ? 0 : Math.min(100, Math.round((option.count / denominator) * 100));
                        return (
                          <li className="mb-3" key={option.optionId}>
                            <div className="d-flex justify-content-between gap-3">
                              <span>{option.label}</span><strong>{option.count}</strong>
                            </div>
                            <div className="progress" role="img" aria-label={option.label + ": " + option.count + " responses"}>
                              <div className="progress-bar" style={{ width: width + "%" }} />
                            </div>
                          </li>
                        );
                      })}
                      {question.type === "MULTI_CHOICE" && <li className="cp-muted small">Answered: {question.multiChoice.answeredCount}</li>}
                    </ul>;
                  })()
                )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
