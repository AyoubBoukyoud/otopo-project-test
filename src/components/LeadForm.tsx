import { CheckIcon } from '@phosphor-icons/react'
import { budgetOptions, serviceOptions } from '../../shared/validateLead'
import { useSite } from '../content/useSite'
import { useLeadForm } from '../hooks/useLeadForm'
import { FormField } from './FormField'

export function LeadForm() {
  const site = useSite()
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
      className="section-space border-t border-line/60 bg-paper-deep"
    >
      <div className="site-container grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 lg:pt-4">
          <h2 id="contact-title" className="section-title reveal">
            {contact.title}
          </h2>
          <p className="lede reveal mt-5">{contact.description}</p>

          <div className="mt-10 border-t border-line pt-7">
            <h3 className="text-sm font-medium text-muted">{contact.detailTitle}</h3>
            <a
              href={`mailto:${site.email}`}
              className="mt-1 inline-flex min-h-11 items-center text-lg font-medium break-all underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              {site.email}
            </a>
            <p className="mt-2 text-sm text-muted">{contact.responseTime}</p>
          </div>
          {/* The one status dot on the page: it marks real availability. */}
          <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium">
            <span
              aria-hidden="true"
              className="motion-pulse size-2 rounded-full bg-[#3f9b52]"
            />
            {contact.availability}
          </p>
        </div>

        <div className="card reveal p-5 shadow-[0_30px_80px_-40px_rgb(23_24_43/0.35)] md:p-9 lg:col-span-7 dark:shadow-none">
          {status === 'success' ? (
            <div className="motion-success flex min-h-[34rem] flex-col items-start justify-center py-8">
              <span className="motion-check inline-flex size-14 items-center justify-center rounded-full bg-signal text-on-signal">
                <CheckIcon aria-hidden="true" className="size-7" weight="bold" />
              </span>
              <h3
                ref={successHeadingRef}
                tabIndex={-1}
                className="mt-7 text-3xl leading-tight font-[560] tracking-[-0.035em]"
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
              <h3 className="text-2xl font-[560] tracking-[-0.03em]">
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
                      error={errors.name && contact.errors.name}
                      required
                    >
                      {({ describedBy }) => (
                        <input
                          id="name"
                          dir="auto"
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
                      error={errors.email && contact.errors.email}
                      required
                    >
                      {({ describedBy }) => (
                        <input
                          id="email"
                          dir="ltr"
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
                        error={errors.company && contact.errors.company}
                      >
                        {({ describedBy }) => (
                          <input
                            id="company"
                            dir="auto"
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
                      error={errors.service && contact.errors.service}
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
                          {serviceOptions.map((service) => (
                            <option key={service} value={service}>
                              {site.serviceLabels[service]}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <FormField
                      id="budget"
                      label={contact.fields.budget.label}
                      error={errors.budget && contact.errors.budget}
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
                          {budgetOptions.map((budget) => (
                            <option key={budget} value={budget}>
                              {site.budgetLabels[budget]}
                            </option>
                          ))}
                        </select>
                      )}
                    </FormField>

                    <div className="md:col-span-2">
                      <FormField
                        id="message"
                        label={contact.fields.message.label}
                        hint={contact.messageHint(values.message.trim().length)}
                        error={errors.message && contact.errors.message}
                        required
                      >
                        {({ describedBy }) => (
                          <textarea
                            id="message"
                            dir="auto"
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
                    className="absolute -start-[10000px] size-px overflow-hidden"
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
                      {contact[serverError]}
                    </div>
                  )}

                  <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      aria-disabled={isSubmitting}
                      className="button-base button-solid px-6 py-3.5 aria-disabled:cursor-wait aria-disabled:opacity-70"
                    >
                      {isSubmitting && <span aria-hidden="true" className="spinner" />}
                      {isSubmitting
                        ? contact.sending
                        : serverError
                          ? contact.retry
                          : contact.submit}
                    </button>
                    <p className="m-0 max-w-[40ch] text-xs leading-relaxed text-muted">
                      {contact.privacyNote}{' '}
                      <a
                        href={contact.privacyHref}
                        className="font-medium text-ink underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        {contact.privacyLabel}
                      </a>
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
