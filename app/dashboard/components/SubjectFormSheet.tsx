// app/dashboard/components/SubjectFormSheet.tsx
// a component for rendering a sheet used to hold our form
import AppButton from "@/app/components/AppButton";
import Spinner from "@/app/components/Spinner";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DiamondPlus } from "lucide-react";
import { useRef, useState } from "react";
import SubjectForm from "./SubjectForm";

const SubjectFormSheet = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  return (
    <Sheet>
      <SheetTrigger asChild>
        <AppButton
          icon={DiamondPlus}
          iconLeft
          iconStyle="group-hover:!-translate-x-0"
        >
          Register Subject
        </AppButton>
      </SheetTrigger>
      <SheetContent
        className="sm:max-w-xl w-full flex flex-col"
        onInteractOutside={(event) => event.preventDefault()}
      >
        {/** Sheet Header */}
        <div className="border-b">
          <SheetHeader>
            <SheetTitle className="text-xl/8 sm:text-lg font-bold">
              Register New Subject
            </SheetTitle>
            <SheetDescription className="text-base sm:text-sm">
              Fill in the form below to register a new subject.
            </SheetDescription>
          </SheetHeader>
        </div>

        {/* Scrollable Form Area */}
        <ScrollArea className="flex-1 px-4 overflow-y-auto">
          <SubjectForm
            formRef={formRef}
            onSubmittingChange={(submitting) => setIsSubmitting(submitting)}
          />
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-4 flex justify-between bg-white">
          <SheetClose asChild>
            <Button
              variant="outline"
              className="text-base sm:text-sm cursor-pointer"
            >
              Cancel
            </Button>
          </SheetClose>
          <Button
            onClick={() => formRef.current?.requestSubmit()}
            className="text-base sm:text-sm cursor-pointer"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Spinner />
                Registering...
              </div>
            ) : (
              "Register"
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SubjectFormSheet;
