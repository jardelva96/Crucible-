using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace Crucible.CSharpParser;

/// Reads C# files passed on stdin (one path per line), emits JSON IR per file on stdout.
internal static class Program
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    public static async Task<int> Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--version")
        {
            Console.WriteLine("crucible-csharp-parser 0.1.0");
            return 0;
        }

        string? line;
        while ((line = await Console.In.ReadLineAsync()) is not null)
        {
            line = line.Trim();
            if (string.IsNullOrEmpty(line)) continue;

            try
            {
                var result = await ParseFileAsync(line);
                Console.WriteLine(JsonSerializer.Serialize(result, JsonOpts));
            }
            catch (Exception ex)
            {
                Console.WriteLine(JsonSerializer.Serialize(new { error = ex.Message, file = line }, JsonOpts));
            }
        }
        return 0;
    }

    private static async Task<object> ParseFileAsync(string path)
    {
        var text = await File.ReadAllTextAsync(path);
        var tree = CSharpSyntaxTree.ParseText(text, path: path);
        var root = await tree.GetRootAsync();

        var classes = root.DescendantNodes().OfType<ClassDeclarationSyntax>().Select(ExtractClass).ToList();
        return new
        {
            file = path,
            classes
        };
    }

    private static object ExtractClass(ClassDeclarationSyntax node)
    {
        var attrs = node.AttributeLists
            .SelectMany(a => a.Attributes)
            .Select(a => a.Name.ToString())
            .ToArray();

        var methods = node.Members.OfType<MethodDeclarationSyntax>().Select(m => new
        {
            name = m.Identifier.Text,
            returnType = m.ReturnType.ToString(),
            attributes = m.AttributeLists.SelectMany(a => a.Attributes).Select(a => a.Name.ToString()).ToArray(),
            parameters = m.ParameterList.Parameters.Select(p => new
            {
                name = p.Identifier.Text,
                type = p.Type?.ToString() ?? "var",
                attributes = p.AttributeLists.SelectMany(a => a.Attributes).Select(a => a.Name.ToString()).ToArray()
            }).ToArray()
        }).ToArray();

        var properties = node.Members.OfType<PropertyDeclarationSyntax>().Select(p => new
        {
            name = p.Identifier.Text,
            type = p.Type.ToString(),
            attributes = p.AttributeLists.SelectMany(a => a.Attributes).Select(a => a.Name.ToString()).ToArray()
        }).ToArray();

        return new
        {
            name = node.Identifier.Text,
            attributes = attrs,
            baseList = node.BaseList?.Types.Select(t => t.Type.ToString()).ToArray() ?? Array.Empty<string>(),
            methods,
            properties
        };
    }
}
