#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

static const NSUInteger MaxSaveBytes = 4 * 1024 * 1024;

@interface OakhavenWindow : NSObject <WKNavigationDelegate, WKScriptMessageHandler>
@property(nonatomic, strong) NSURL *gameURL;
@property(nonatomic, strong) NSURL *saveURL;
@property(nonatomic, strong) WKWebView *view;
@property(nonatomic) int status;
@property(nonatomic) CFAbsoluteTime deadline;
- (void)openWhenWindowIsReady;
- (void)close;
@end

@implementation OakhavenWindow

- (void)openWhenWindowIsReady {
    if (self.view || self.status != 0)
        return;

    NSWindow *window = NSApp.mainWindow ?: NSApp.keyWindow;
    if (!window.contentView) {
        if (CFAbsoluteTimeGetCurrent() >= self.deadline)
            self.status = -1;
        return;
    }

    WKWebViewConfiguration *configuration = [WKWebViewConfiguration new];
    configuration.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    WKUserContentController *scripts = configuration.userContentController;
    [scripts addScriptMessageHandler:self name:@"oakhaven"];
    NSData *saved = [NSData dataWithContentsOfURL:self.saveURL];
    NSString *snapshot = saved.length <= MaxSaveBytes ? [saved base64EncodedStringWithOptions:0] : @"";
    NSString *hydration = [NSString stringWithFormat:@"window.oakhavenSave = '%@';", snapshot ?: @""];
    [scripts addUserScript:[[WKUserScript alloc] initWithSource:hydration
                                              injectionTime:WKUserScriptInjectionTimeAtDocumentStart
                                           forMainFrameOnly:YES]];
    NSView *content = window.contentView;
    self.view = [[WKWebView alloc] initWithFrame:content.bounds configuration:configuration];
    self.view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    self.view.navigationDelegate = self;
    self.view.allowsBackForwardNavigationGestures = NO;
    [content addSubview:self.view positioned:NSWindowAbove relativeTo:nil];
    [window makeFirstResponder:self.view];
    [self.view loadFileURL:self.gameURL allowingReadAccessToURL:[self.gameURL URLByDeletingLastPathComponent]];
}

- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (!message.frameInfo.isMainFrame || ![message.body isKindOfClass:NSString.class])
        return;
    NSString *payload = message.body;
    if ([payload isEqualToString:@"quit"]) {
        self.status = 2;
    } else if ([payload isEqualToString:@"ready"]) {
        self.status = 1;
    } else if ([payload hasPrefix:@"save:"] && payload.length <= MaxSaveBytes) {
        NSData *bytes = [[payload substringFromIndex:5] dataUsingEncoding:NSUTF8StringEncoding];
        if (!bytes || bytes.length > MaxSaveBytes)
            return;
        if (![bytes writeToURL:self.saveURL options:NSDataWritingAtomic error:nil])
            NSLog(@"Abyssal Ascent could not write the save file.");
    }
}

- (void)webView:(WKWebView *)view decidePolicyForNavigationAction:(WKNavigationAction *)action
        decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *url = action.request.URL;
    BOOL localGame = url.isFileURL &&
        [url.URLByResolvingSymlinksInPath.path isEqualToString:self.gameURL.URLByResolvingSymlinksInPath.path];
    decide(localGame ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}

- (void)webView:(WKWebView *)view didFailProvisionalNavigation:(WKNavigation *)navigation withError:(NSError *)error {
    NSLog(@"Abyssal Ascent failed to load the local game: %@", error.localizedDescription);
    self.status = -2;
}

- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    self.status = -2;
}

- (void)close {
    [self.view.configuration.userContentController removeScriptMessageHandlerForName:@"oakhaven"];
    [self.view stopLoading];
    [self.view removeFromSuperview];
    self.view = nil;
}
@end

static OakhavenWindow *activeWindow;

extern "C" __attribute__((visibility("default"))) int OakhavenStart(const char *gamePath, const char *dataPath) {
    if (activeWindow || !gamePath || !dataPath)
        return -1;
    activeWindow = [OakhavenWindow new];
    activeWindow.gameURL = [NSURL fileURLWithPath:[NSString stringWithUTF8String:gamePath]];
    NSURL *storage = [NSURL fileURLWithPath:[NSString stringWithUTF8String:dataPath] isDirectory:YES];
    activeWindow.saveURL = [storage URLByAppendingPathComponent:@"oakhaven-save.json"];
    activeWindow.deadline = CFAbsoluteTimeGetCurrent() + 12;
    [activeWindow openWhenWindowIsReady];
    return 0;
}

extern "C" __attribute__((visibility("default"))) int OakhavenPoll() {
    [activeWindow openWhenWindowIsReady];
    if (activeWindow.view && activeWindow.status == 0 &&
        CFAbsoluteTimeGetCurrent() >= activeWindow.deadline + 15)
        activeWindow.status = -2;
    return activeWindow ? activeWindow.status : -1;
}

extern "C" __attribute__((visibility("default"))) void OakhavenStop() {
    [activeWindow close];
    activeWindow = nil;
}
