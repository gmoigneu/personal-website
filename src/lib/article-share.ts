import { Effect, Layer, Schema } from 'effect';
import { Command, UiSchema } from 'effect/ui';
import { BrowserHost, Html } from 'effect/ui/html';

const Message = UiSchema.TaggedEnum({ Copy: {}, Copied: {}, CopyFailed: {}, Reset: {} });
const CopyLink = Command.make('CopyLink', { args: { url: Schema.String } }, ({ url }) =>
	Effect.tryPromise(() => navigator.clipboard.writeText(url)).pipe(
		Effect.match({ onSuccess: Message.Copied, onFailure: () => Message.CopyFailed() }),
	),
);
const Reset = Command.make('ResetCopyFeedback', {}, () =>
	Effect.sleep('2 seconds').pipe(Effect.as(Message.Reset())),
);

const Share = Html.component({
	name: 'ArticleShare',
	props: Schema.Struct({ url: Schema.String }),
	model: Schema.Literals(['ready', 'copying', 'copied', 'failed']),
	message: Message,
}).make({
	init: () => 'ready',
	update: {
		Copy: ($) => $.model === 'ready' ? $.set('copying').run(CopyLink.make({ url: $.props.url })) : $.model,
		Copied: ($) => $.set('copied').run(Reset.make({})),
		CopyFailed: ($) => $.set('failed').run(Reset.make({})),
		Reset: () => 'ready',
	},
	view: (h, status) => h.div.class('article-share-controls').children(
		h.button.attr('type', 'button').class('article-share-button')
			.attr('aria-disabled', status === 'ready' ? undefined : 'true')
			.on('click', Message.Copy()).children('Copy link'),
		h.span.attr('role', 'status').class('article-share-status').children(
			status === 'copied' ? 'Link copied' : status === 'failed' ? 'Copy failed' : '',
		),
	),
});

export function mountArticleShare(container: HTMLElement, url: string) {
	Effect.runFork(Layer.launch(BrowserHost.mount(Share, { url }, container)));
}
