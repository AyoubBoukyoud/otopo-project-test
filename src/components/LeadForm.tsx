import { site } from '../content/site'
import { useLeadForm } from '../hooks/useLeadForm'
import { FormField } from './FormField'

export function LeadForm() {
  const { contact } = site
  const {
    values,
    errors,
    status,
    serverError,
    announcement,
    formRef,
    successHeadingRef,
    updateField,
    blurField,
    submit,
    reset,
  } = useLeadForm()
  const isSubmitting = status === 'submitting'

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-space bg-paper-deep"
    >
      <div className="site-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:pt-8">
          <p className="eyebrow text-forest">{contact.eyebrow}</p>
          <h2 id="contact-title" className="section-title">
            {contact.title}
          </h2>
          <p className="mt-6 max-w-[52ch] leading-relaxed text-muted">
            {contact.description}
          </p>

          <div className="mt-10 border-t border-line pt-7">
            <h3 className="text-sm font-semibold">{contact.detailTitle}</h3>
            <a
              href={`mailto:${site.email}`}
              className="mt-2 inline-flex min-h-11 items-center font-semibold break-all underline decoration-forest/40 underline-offset-4 hover:decoration-forest"
            >
              {site.email}
            </a>
            <p className="mt-2 text-sm text-muted">{contact.responseTime}</p>
          </div>
          <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-forest/25 px-4 py-2 text-xs font-semibold text-forest">
            <span aria-hidden="true" className="size-2 rounded-full bg-forest" />
            {contact.availability}
          </p>
        </div>

        <div className="rounded-2xl border border-line/80 bg-white p-5 shadow-[0_24px_70px_-35px_rgba(18,43,39,0.35)] md:p-8">
          {status === 'success' ? (
            <div className="flex min-h-[34rem] flex-col items-start justify-center py-8">
              <span className="inline-flex size-14 items-center justify-center rounded-full bg-signal">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </span>
              <h3
                ref={successHeadingRef}
                tabIndex={-1}
                className="mt-7 text-3xl leading-tight font-semibold tracking-[-0.04em]"
              >
                {contact.successTitle}
              </h3>
              <p className="mt-4 max-w-[45ch] leading-relaxed text-muted">
                {contact.successMessage}
              </p>
              <button
                type="button"
                onClick={reset}
                className="button-base button-primary mt-8"
              >
                {contact.reset}
              </button>
            </div>
          ) : (
            <>
              <h3 className="text-2xl font-semibold tracking-[-0.035em]">
                {contact.formTitle}
              </h3>
              <p className="mt-2 text-xs text-muted">{contact.requiredNote}</p>
              <form
                ref={formRef}
                onSubmit={submit}
                noValidate
                aria-busy={isSubmitting}
                className="mt-7"
              >
                <p aria-live="polite" aria-atomic="true" className="sr-only">
                  {announcement}
                </p>
                {/* Not disabled while sending: disabling would drop keyboard focus to <body>.
                    useLeadForm already ignores repeat submits. */}
                <fieldset className="contents">
                  <div className="grid gap-5 md:grid-cols-2">
                    <FormField
                      id="name"
                      label={contact.fields.name.label}
                      error={errors.name}
                      required
                    >
                      {({ describedBy }) => (
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          minLength={2}
                          maxLength={80}
                          value={values.name}
                          onChange={(event) => updateField('name', event.target.value)}
                          onBlur={() => blurField('name')}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={describedBy}
                          placeholder={contact.fields.name.placeholder}
                          className="form-control"
                        />
                      )}
                    </FormField>

                    <FormField
                      id="email"
                      label={contact.fields.email.label}
                      error={errors.email}
                      required
                    >
                      {({ describedBy }) => (
                        <input
                          id="email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          required
                          maxLength={254}
                          value={values.email}
                          onChange={(event) => updateField('email', event.target.value)}
                          onBlur={() => blurField('email')}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={describedBy}
                          placeholder={contact.fields.email.placeholder}
                          className="form-control"
                        />
                      )}
                    </FormField>

                    <div className="md:col-span-2">
                      <FormField
                        id="company"
                        label={contact.fields.company.label}
                        error={errors.company}
                      >
                        {({ describedBy }) => (
                          <input
                            id="company"
                            name="company"
                            type="text"
                            autoComplete="organization"
                            maxLength={100}
                            value={values.company}
                            onChange={(event) =>
                              updateField('company', event.target.value)
                            }
                            onBlur={() => blurField('company')}
                            aria-invalid={Boolean(errors.company)}
                            aria-describedby={describedBy}
                            placeholder={contact.fields.company.placeholder}
                            className="form-control"
                          />
                        )}
                      </FormField>
                    </div>

                    <FormField
                      id="service"
                      label={contact.fields.service.label}
                      error={errors.service}
                      required
                    >
                      {({ describedBy }) => (
                        <select
                          id="service"
                          name="service"
                          required
                          value={values.service}
                          onChange={(event) =>
                            updateField('service', event.target.value)
                          }
                          onBlur={() => blurField('service')}
                          aria-invalid={Boolean(errors.service)}
                          aria-describedby={describedBy}
                          className="form-control"
                        >
                          <option value="" disabled>
                            {contact.servicePlaceholder}
                          </option>
                          {contact.serviceOptions.map((service) => (
                            <option key={service} value={service}>
                              {service}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <FormField
                      id="budget"
                      label={contact.fields.budget.label}
                      error={errors.budget}
                      required
                    >
                      {({ describedBy }) => (
                        <select
                          id="budget"
                          name="budget"
                          required
                          value={values.budget}
                          onChange={(event) =>
                            updateField('budget', event.target.value)
                          }
                          onBlur={() => blurField('budget')}
                          aria-invalid={Boolean(errors.budget)}
                          aria-describedby={describedBy}
                          className="form-control"
                        >
                          <option value="" disabled>
                            {contact.budgetPlaceholder}
                          </option>
                          {contact.budgetOptions.map((budget) => (
                            <option key={budget} value={budget}>
                              {budget}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <div className="md:col-span-2">
                      <FormField
                        id="message"
                        label={contact.fields.message.label}
                        hint={`20–1,000 characters. ${values.message.trim().length}/1,000`}
                        error={errors.message}
                        required
                      >
                        {({ describedBy }) => (
                          <textarea
                            id="message"
                            name="message"
                            rows={5}
                            required
                            minLength={20}
                            maxLength={1000}
                            value={values.message}
                            onChange={(event) =>
                              updateField('message', event.target.value)
                            }
                            onBlur={() => blurField('message')}
                            aria-invalid={Boolean(errors.message)}
                            aria-describedby={describedBy}
                            placeholder={contact.fields.message.placeholder}
                            className="form-control resize-y"
                          />
                        )}
                      </FormField>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute -left-[10000px] size-px overflow-hidden"
                  >
                    {/* Honeypot. Its id and name avoid words like "website" or "url" that
                        browsers and password managers autofill for real visitors. */}
                    <label htmlFor="lead-hp">{contact.fields.website.label}</label>
                    <input
                      id="lead-hp"
                      name="lead_hp"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(event) => updateField('website', event.target.value)}
                    />
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="mt-6 rounded-lg bg-error/10 p-4 text-sm text-error"
                    >
                      {serverError}
                    </div>
                  )}

                  <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      aria-disabled={isSubmitting}
                      className="button-base bg-ink px-6 text-white hover:bg-forest-light aria-disabled:cursor-wait aria-disabled:opacity-70"
                    >
                      {isSubmitting && <span aria-hidden="true" className="spinner" />}
                      {isSubmitting
                        ? contact.sending
                        : serverError
                          ? contact.retry
                          : contact.submit}
                    </button>
                    <p className="m-0 max-w-[40ch] text-xs leading-relaxed text-muted">
                      {contact.privacyNote}
                    </p>
                  </div>
                </fieldset>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
