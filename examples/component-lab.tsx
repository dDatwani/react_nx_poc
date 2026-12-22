"use client";

import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@react-nx-poc/ui/components/button";
import { Checkbox } from "@react-nx-poc/ui/components/checkbox";
import { DatePicker } from "@react-nx-poc/ui/components/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@react-nx-poc/ui/components/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@react-nx-poc/ui/components/field";
import { Input } from "@react-nx-poc/ui/components/input";
import {
  RadioGroup,
  RadioGroupItem,
} from "@react-nx-poc/ui/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@react-nx-poc/ui/components/select";
import { Sidebar, SidebarLink } from "@react-nx-poc/ui/components/sidebar";
import { Textarea } from "@react-nx-poc/ui/components/textarea";
import { Widget } from "@react-nx-poc/ui/components/widget";

type RequestForm = {
  title: string;
  notes: string;
  priority: string;
  contact: string;
  dueDate: string;
  confirmed: boolean;
};

function controlProps(id: string, error?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? id + "-error" : undefined,
  };
}

export function ComponentLab() {
  const prefix = useId();
  const [result, setResult] = useState<RequestForm>();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RequestForm>({
    defaultValues: {
      title: "",
      notes: "",
      priority: "",
      contact: "email",
      dueDate: "",
      confirmed: false,
    },
  });

  const title = prefix + "-title";
  const notes = prefix + "-notes";
  const priority = prefix + "-priority";
  const date = prefix + "-date";
  const confirmed = prefix + "-confirmed";
  const contact = prefix + "-contact";

  return (
    <>
      <h1>Component lab</h1>
      <p className="page-description">
        Try the shared form controls with React Hook Form validation.
      </p>
      <div className="component-lab">
        <Sidebar aria-label="Component lab">
          <SidebarLink href="#request-form" aria-current="page">
            Request form
          </SidebarLink>
          <SidebarLink href="/catalog">Catalog demo</SidebarLink>
        </Sidebar>
        <Widget
          id="request-form"
          heading="Create a request"
          description="A title, priority, due date, and confirmation are required."
          action={
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  Form help
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Form help</DialogTitle>
                  <DialogDescription>
                    All values stay in this demo. Use Reset to start over.
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          }
        >
          <form
            noValidate
            onSubmit={handleSubmit(setResult, () => setResult(undefined))}
            onReset={(event) => {
              event.preventDefault();
              reset();
              setResult(undefined);
            }}
          >
            <FieldGroup>
              <Field data-invalid={!!errors.title}>
                <FieldLabel htmlFor={title}>Request title</FieldLabel>
                <Input
                  required
                  {...register("title", {
                    validate: (value) =>
                      value.trim().length >= 3 ||
                      "Enter at least three characters.",
                  })}
                  {...controlProps(title, errors.title?.message)}
                />
                <FieldError id={title + "-error"}>
                  {errors.title?.message}
                </FieldError>
              </Field>
              <Field data-invalid={!!errors.notes}>
                <FieldLabel htmlFor={notes}>Notes</FieldLabel>
                <Textarea
                  {...register("notes", {
                    maxLength: {
                      value: 200,
                      message: "Use 200 characters or fewer.",
                    },
                  })}
                  {...controlProps(notes, errors.notes?.message)}
                />
                <FieldError id={notes + "-error"}>
                  {errors.notes?.message}
                </FieldError>
              </Field>
              <Controller
                name="priority"
                control={control}
                rules={{ required: "Choose a priority." }}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={priority}>Priority</FieldLabel>
                    <Select
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      required
                    >
                      <SelectTrigger
                        ref={field.ref}
                        onBlur={field.onBlur}
                        {...controlProps(priority, fieldState.error?.message)}
                      >
                        <SelectValue placeholder="Choose a priority" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError id={priority + "-error"}>
                      {fieldState.error?.message}
                    </FieldError>
                  </Field>
                )}
              />
              <Controller
                name="contact"
                control={control}
                render={({ field }) => (
                  <FieldSet>
                    <FieldLegend id={contact}>Preferred contact</FieldLegend>
                    <RadioGroup
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-labelledby={contact}
                    >
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          ref={field.ref}
                          id={contact + "-email"}
                          value="email"
                        />
                        <FieldLabel htmlFor={contact + "-email"}>
                          Email
                        </FieldLabel>
                      </Field>
                      <Field orientation="horizontal">
                        <RadioGroupItem id={contact + "-phone"} value="phone" />
                        <FieldLabel htmlFor={contact + "-phone"}>
                          Phone
                        </FieldLabel>
                      </Field>
                    </RadioGroup>
                  </FieldSet>
                )}
              />
              <Controller
                name="dueDate"
                control={control}
                rules={{ required: "Choose a due date." }}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={date}>Due date (required)</FieldLabel>
                    <DatePicker
                      {...field}
                      {...controlProps(date, fieldState.error?.message)}
                      className="component-lab-date"
                    />
                    <FieldError id={date + "-error"}>
                      {fieldState.error?.message}
                    </FieldError>
                  </Field>
                )}
              />
              <Controller
                name="confirmed"
                control={control}
                rules={{
                  validate: (value) => value || "Confirm before submitting.",
                }}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <Field orientation="horizontal">
                      <Checkbox
                        name={field.name}
                        ref={field.ref}
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(checked === true)
                        }
                        onBlur={field.onBlur}
                        {...controlProps(confirmed, fieldState.error?.message)}
                        required
                      />
                      <FieldLabel htmlFor={confirmed}>
                        I checked the details
                      </FieldLabel>
                    </Field>
                    <FieldError id={confirmed + "-error"}>
                      {fieldState.error?.message}
                    </FieldError>
                  </Field>
                )}
              />
              <div className="component-lab-actions">
                <Button type="submit">Submit request</Button>
                <Button type="reset" variant="outline">
                  Reset
                </Button>
              </div>
            </FieldGroup>
          </form>
          {result && (
            <div className="component-lab-result">
              <h3>Submitted values</h3>
              <pre aria-label="Submitted values">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </Widget>
      </div>
    </>
  );
}
