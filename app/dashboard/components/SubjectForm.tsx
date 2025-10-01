// app/dashboard/components/SubjectForm.tsx
// input form component for registering a subject
// TODO: Render field in the education level field
"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import "easymde/dist/easymde.min.css"; // Mark-down-editor css
import dynamic from "next/dynamic";
import { useState } from "react";
import { useForm } from "react-hook-form"; // react forms
import z from "zod";
// shadcn components
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
// modules
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import useSchoolLevels from "@/hooks/useSchoolLevels";
import { subjectSchema } from "@/lib/validationSchema";
import { School } from "@/utils/interfaces";
import { ChevronsUpDown } from "lucide-react";

// define schema
type subjectData = z.infer<typeof subjectSchema>;

interface Props {
  formRef?: React.RefObject<HTMLFormElement | null>;
  onSubmittingChange?: (isSubmitting: boolean) => void;
  data?: School;
}

const SubjectForm = ({ formRef, onSubmittingChange, data }: Props) => {
  const [open, setOpen] = useState(false); // for opening popup
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  // define form
  const form = useForm<subjectData>({
    resolver: zodResolver(subjectSchema),
    defaultValues: {
      id: "",
      name: "",
      level: "",
      description: "",
    },
  });

  // custom hook for fetching schools levels
  const { data: levels = [], isLoading, error } = useSchoolLevels();

  // submit handler
  const onSubmit = async (formData: subjectData) => {
    onSubmittingChange?.(true);
    console.log("subject submitted", formData);
  };

  return (
    <div>
      {/* Form - shadcn */}
      <Form {...form}>
        {/* Form - React Hook Form */}
        <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-7">
            {/* Subject name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel htmlFor="name" className="text-base sm:text-sm">
                    Subject Name: <span className="text-red-400">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      id="name"
                      className="h-12 sm:h-10"
                      placeholder="e.g. Mathematics"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Education level */}
            <FormField
              control={form.control}
              name="level"
              render={() => (
                <FormItem>
                  <FormLabel htmlFor="level" className="text-base sm:text-sm">
                    Education Level: <span className="text-red-400">*</span>
                  </FormLabel>
                  <FormControl>
                    <Popover open={open} onOpenChange={setOpen} modal={true}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`${
                            !selectedLevel && "text-muted-foreground"
                          }  w-full justify-between font-normal`}
                        >
                          {selectedLevel
                            ? selectedLevel
                            : "Select Education Level"}
                          <ChevronsUpDown className="opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="p-0" align="start">
                        <Command>
                          <CommandList>
                            {isLoading && (
                              <CommandEmpty>
                                {isLoading
                                  ? "Loading Education Levels..."
                                  : "No Education Levels Found."}
                              </CommandEmpty>
                            )}
                            {error && (
                              <p className="text-red-500 text-sm text-center py-5">
                                {error.message}
                              </p>
                            )}
                            <CommandGroup>
                              {levels.map((level) => (
                                <CommandItem
                                  key={level.id}
                                  value={level.level}
                                  className="cursor-pointer"
                                  onSelect={(value) => {
                                    const selected = levels.find(
                                      (item) => item.level === value
                                    );
                                    if (!selected) return;
                                    setSelectedLevel(`${selected.level}`);
                                    form.setValue("level", `${selected.level}`);
                                    setOpen(false);
                                  }}
                                >
                                  {`${level.level}`}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel
                    htmlFor="description"
                    className="text-base sm:text-sm"
                  >
                    Description: <span className="text-red-400">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      id="description"
                      placeholder="Type subject description"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>
    </div>
  );
};

export default SubjectForm;
