import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy, CheckCircle2, Share2 } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { toast } from 'sonner';

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shareText: string;
  title?: string;
}

const ShareModal = ({ open, onOpenChange, shareText, title = 'Share Stats' }: ShareModalProps) => {
  const [isCopied, setIsCopied] = useState(false);

  // The native app also offers the iOS share sheet (Messages, Mail, etc.)
  const isNative = Capacitor.isNativePlatform();

  // Share only the stats content, without the promotional text
  const getTextToShare = () =>
    shareText
      .replace(/\n\nI'm (tracking|keeping) (game scores|my stats|our scores) on Trackle!\n?/g, '')
      .trim();

  const handleNativeShare = async () => {
    try {
      await Share.share({ text: getTextToShare() });
    } catch (err) {
      // Dismissing the share sheet rejects too; that isn't a failure
      if (!/cancel/i.test((err as Error)?.message ?? '')) {
        console.error('Failed to share:', err);
        toast.error('Failed to share');
      }
    }
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getTextToShare());
      setIsCopied(true);
      toast.success('Copied to clipboard!');
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Failed to copy');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Preview your stats before sharing
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-2">
            <div className="bg-secondary/30 rounded-md p-4 my-4 whitespace-pre-wrap font-mono text-sm overflow-auto max-h-[300px]">
              {shareText}
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:space-x-0">
            <Button 
              variant={isNative ? "outline" : "default"}
              onClick={handleCopyToClipboard}
              className="w-full sm:w-auto"
            >
              {isCopied ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy to Clipboard
                </>
              )}
            </Button>
            {isNative && (
              <Button onClick={handleNativeShare} className="w-full sm:w-auto">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ShareModal;
